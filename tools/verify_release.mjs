#!/usr/bin/env node
/**
 * FulfillAudit Mandatory Pre-Deploy Verification Gate (`npm run verify`)
 * Zero npm dependencies; runs build, 17-suite engine/crypto tests, CSS/copy/SEO audits,
 * live local Worker + static assets HTTP server, and real headless Chrome CDP verification.
 */

import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import workerApp from "../src/worker/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const clientDir = path.join(repoRoot, "src/client");

const MIME_MAP = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function runCmd(cmd, args) {
  execFileSync(cmd, args, { cwd: repoRoot, stdio: "inherit" });
}

function collectFilesRecursive(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFilesRecursive(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function parseHeadersRules(raw) {
  const globalHeaders = {};
  const pathHeaders = {};
  const lines = raw.split(/\r?\n/);
  let currentSection = null;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (!/^\s/.test(line)) {
      currentSection = trimmed;
      if (currentSection !== "/*" && !pathHeaders[currentSection]) {
        pathHeaders[currentSection] = {};
      }
      continue;
    }
    if (currentSection && /^\s+/.test(line)) {
      const idx = line.indexOf(":");
      if (idx > -1) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (currentSection === "/*") globalHeaders[k] = v;
        else pathHeaders[currentSection][k] = v;
      }
    }
  }
  return { globalHeaders, pathHeaders };
}

function checkStaticAudits() {
  console.log("-> [Verify 1] Scanning src/client CSS coverage, rule-count consistency & UTF-8 no-BOM...");
  const css = fs.readFileSync(path.join(clientDir, "styles.css"), "utf8");
  const htmlFiles = collectFilesRecursive(clientDir, [".html"]);
  const scanFiles = [...htmlFiles, path.join(clientDir, "app.js")];

  const missingClasses = [];
  const ignoredTokens = new Set(["whopCheckoutBtn", "tplDownloadBtn", "openPaywallTrigger", "csv-dropzone"]);
  for (const filePath of scanFiles) {
    const rel = path.relative(repoRoot, filePath);
    const content = fs.readFileSync(filePath, "utf8");
    assert.ok(!/7[\s-]rule/i.test(content), `Stale 7-rule reference found in ${rel}`);
    const re = /class(?:Name)?\s*=\s*"([^"]+)"/g;
    let m;
    while ((m = re.exec(content))) {
      const cleaned = m[1].replace(/\$\{[^}]+\}/g, " ");
      for (const tok of cleaned.split(/\s+/).filter(Boolean)) {
        if (tok.includes("${") || tok.includes("}") || /^[?:|+&'"()]+$/.test(tok) || tok.includes("'") || ignoredTokens.has(tok)) continue;
        const esc = "." + tok.replace(/[^a-zA-Z0-9_-]/g, (c) => "\\" + c);
        if (!css.includes(esc)) missingClasses.push(`${tok} (${rel})`);
      }
    }
  }
  assert.equal(missingClasses.length, 0, `Missing CSS classes in styles.css:\n${missingClasses.join("\n")}`);

  const llmsTxt = fs.readFileSync(path.join(clientDir, "llms.txt"), "utf8");
  assert.ok(!/7[\s-]rule/i.test(llmsTxt), "Stale 7-rule reference in llms.txt");

  // Enforce UTF-8 no-BOM across key workspace dirs
  for (const dir of ["src", "tools", "tests"]) {
    for (const f of collectFilesRecursive(path.join(repoRoot, dir), [".js", ".mjs", ".html", ".css", ".py"])) {
      const buf = fs.readFileSync(f);
      assert.ok(!(buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `UTF-8 BOM detected in ${f}`);
    }
  }
  console.log("   OK: Zero stale 7-rule strings, 100% CSS coverage, zero UTF-8 BOMs.");
}

function findChromeBinary() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Chrome or Edge headless binary not found for browser verification.");
}

class CdpSession {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalAsync(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression: `(${expression})()`,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      throw new Error(`Browser JS exception: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result ? res.result.value : undefined;
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function startLocalWorkerServer() {
  const { globalHeaders, pathHeaders } = parseHeadersRules(fs.readFileSync(path.join(clientDir, "_headers"), "utf8"));
  const serverRequestLog = [];

  const assetFetch = async (request) => {
    const u = new URL(request.url);
    let relPath = decodeURIComponent(u.pathname).replace(/^\/+/, "");
    if (!relPath || u.pathname.endsWith("/")) relPath += "index.html";
    const absPath = path.resolve(clientDir, relPath);
    if (!absPath.startsWith(path.resolve(clientDir))) {
      return new Response("Forbidden", { status: 403 });
    }
    if (!fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
      return new Response("Not Found", { status: 404 });
    }
    const ext = path.extname(absPath).toLowerCase();
    const buf = fs.readFileSync(absPath);
    const exactPathHdrs = pathHeaders[u.pathname] || {};
    return new Response(buf, {
      status: 200,
      headers: {
        "Content-Type": MIME_MAP[ext] || "application/octet-stream",
        ...globalHeaders,
        ...exactPathHdrs
      }
    });
  };

  const mockEnv = {
    APP_ENV: "development",
    TOKEN_HMAC_SECRET: "verify_release_hmac_secret_key_2026_32b",
    ALLOW_SANDBOX_UNLOCK: "false",
    WHOP_API_KEY: "whop_verify_key",
    WHOP_FETCH: async () => new Response(JSON.stringify({ error: { message: "Invalid receipt in local verify" } }), { status: 404 }),
    ASSETS: { fetch: assetFetch }
  };

  const server = http.createServer(async (req, res) => {
    const reqUrl = `http://127.0.0.1:${server.address().port}${req.url}`;
    serverRequestLog.push({ method: req.method, path: req.url });
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = chunks.length > 0 && req.method !== "GET" && req.method !== "HEAD" ? Buffer.concat(chunks) : undefined;
    const workerReq = new Request(reqUrl, {
      method: req.method,
      headers: req.headers,
      body
    });
    const workerRes = await workerApp.fetch(workerReq, mockEnv);
    const hdrObj = {};
    workerRes.headers.forEach((v, k) => { hdrObj[k] = v; });
    res.writeHead(workerRes.status, hdrObj);
    const arr = Buffer.from(await workerRes.arrayBuffer());
    res.end(arr);
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  return { server, baseUrl, serverRequestLog };
}

async function waitForHttpJson(url, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`Timed out waiting for Chrome DevTools endpoint at ${url}`);
}

async function runBrowserAssertions(baseUrl, serverRequestLog) {
  console.log("-> [Verify 3] Launching headless Chromium via CDP for zero-egress & E2E DOM assertions...");
  const chromeBin = findChromeBinary();
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), "fulfillaudit-cdp-"));
  const portFile = path.join(tempProfile, "DevToolsActivePort");
  const chromeProc = spawn(chromeBin, [
    "--headless=new",
    "--disable-gpu",
    "--disable-extensions",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${tempProfile}`,
    "about:blank"
  ], { stdio: "ignore" });

  let cdp = null;
  try {
    const start = Date.now();
    let wsPort = "";
    while (Date.now() - start < 10000) {
      if (fs.existsSync(portFile)) {
        try {
          const lines = fs.readFileSync(portFile, "utf8").split(/\r?\n/).filter(Boolean);
          if (lines[0]) {
            wsPort = lines[0].trim();
            break;
          }
        } catch {}
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    if (!wsPort) throw new Error("Chrome DevToolsActivePort file did not appear.");

    const targets = await waitForHttpJson(`http://127.0.0.1:${wsPort}/json/list`);
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    assert.ok(pageTarget && pageTarget.webSocketDebuggerUrl, "Missing CDP page target");

    cdp = new CdpSession(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");

    const navigateAndWait = async (url) => {
      cdp.events = [];
      serverRequestLog.length = 0;
      await cdp.send("Page.navigate", { url });
      for (let i = 0; i < 60; i++) {
        const ready = await cdp.evalAsync(`() => document.readyState === "complete"`);
        if (ready) break;
        await new Promise((r) => setTimeout(r, 80));
      }
      await new Promise((r) => setTimeout(r, 350));
    };

    const getFatalConsoleErrors = () =>
      cdp.events.filter((ev) =>
        (ev.method === "Runtime.exceptionThrown") ||
        (ev.method === "Runtime.consoleAPICalled" && ev.params && ev.params.type === "error") ||
        (ev.method === "Log.entryAdded" && ev.params && ev.params.entry && ev.params.entry.level === "error")
      );

    // A. Homepage verification
    await navigateAndWait(`${baseUrl}/`);
    const bootApiCalls = serverRequestLog.filter((r) => r.path.startsWith("/api/"));
    assert.equal(bootApiCalls.length, 0, `Homepage cold boot must fire 0 /api/ calls, saw: ${JSON.stringify(bootApiCalls)}`);
    assert.equal(getFatalConsoleErrors().length, 0, `Homepage console errors: ${JSON.stringify(getFatalConsoleErrors())}`);

    const homeCold = await cdp.evalAsync(`async () => {
      for (let i = 0; i < 40; i++) {
        const s = document.getElementById("scorecardSummary")?.textContent || "";
        if (s && !s.includes("Scanning")) break;
        await new Promise(r => setTimeout(r, 50));
      }
      return {
        summary: document.getElementById("scorecardSummary")?.textContent?.trim(),
        kpiBilled: document.getElementById("kpiBilled")?.textContent?.trim(),
        kpiRecoverable: document.getElementById("kpiRecoverable")?.textContent?.trim(),
        zeroEgressBadge: document.getElementById("zeroEgressBadge")?.textContent?.trim(),
        presets: [...document.querySelectorAll("#presetSelect option")].map(o => o.value),
        currencies: [...document.querySelectorAll("#currencySelect option")].map(o => o.value)
      };
    }`);
    assert.equal(homeCold.kpiBilled, "$18,400.00");
    assert.equal(homeCold.kpiRecoverable, "$772.80");
    assert.ok(homeCold.summary.includes("20 exceptions across 9 rules") && homeCold.summary.includes("4.2%"), `Unexpected summary: ${homeCold.summary}`);
    assert.ok(homeCold.zeroEgressBadge.includes("100% Client-Side: Disconnect Wi-Fi and run your CSV to verify 0 bytes leave your browser."));
    for (const banned of ["MERCADO_LIBRE_FULL", "SHOPEE_LAZADA", "TIKTOK_FBT", "TAKEALOT_ZA", "AMAZON_FBA"]) {
      assert.ok(!homeCold.presets.includes(banned), `Preset ${banned} should be removed from homepage`);
    }
    assert.ok(!homeCold.currencies.includes("ZAR") && !homeCold.currencies.includes("MXN") && !homeCold.currencies.includes("BRL"));

    // Reset CDP & server logs, then run audit + preset switch + reload sample + COGS toggle -> MUST fire 0 network requests!
    cdp.events = [];
    serverRequestLog.length = 0;

    const interactiveCheck = await cdp.evalAsync(`async () => {
      const appNetCalls = [];
      const origFetch = window.fetch;
      const origBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
      window.fetch = (...args) => { appNetCalls.push("fetch:" + String(args[0])); return origFetch(...args); };
      if (origBeacon) {
        navigator.sendBeacon = (...args) => { appNetCalls.push("beacon:" + String(args[0])); return origBeacon(...args); };
      }

      document.getElementById("runAuditBtn").click();
      await new Promise(r => setTimeout(r, 120));

      const cogsSel = document.getElementById("cogsBasisSelect");
      const getPerUnit = (sku) => {
        const tr = [...document.querySelectorAll("#cogsTableBody tr")].find(r => r.textContent.includes(sku));
        return tr ? tr.querySelectorAll("td")[4]?.textContent?.trim() : "";
      };
      cogsSel.value = "CUBIC";
      cogsSel.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise(r => setTimeout(r, 100));
      const cubicCase = getPerUnit("HP-CASE-12");
      const cubicShaker = getPerUnit("HP-SHAKER-24");

      cogsSel.value = "UNITS";
      cogsSel.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise(r => setTimeout(r, 100));
      const unitsCase = getPerUnit("HP-CASE-12");

      document.getElementById("calcUnitToggle").click();
      await new Promise(r => setTimeout(r, 80));
      const calcTextMetric = document.getElementById("tab-calculator")?.innerText || "";
      const peakOptionsMetric = [...document.querySelectorAll("#calcPeakTierSelect option")].map(o => o.textContent);

      const dt = new DataTransfer();
      dt.items.add(new File([["Invoice Date,Fee Type,Shipment ID,Amount", "2026-11-10,Shipping,SB-UPLOAD-1,25.00"].join(String.fromCharCode(10))], "test_upload.csv", { type: "text/csv" }));
      const bf = document.getElementById("billingFile");
      bf.files = dt.files;
      bf.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise(r => setTimeout(r, 150));
      const uploadedKpiBilled = document.getElementById("kpiBilled")?.textContent?.trim();

      document.getElementById("loadSampleBtn").click();
      await new Promise(r => setTimeout(r, 120));

      document.getElementById("openPaywallTopBtn").click();
      document.querySelector("#paywallModal details").open = true;
      const inp = document.getElementById("restoreReceiptInput");
      inp.value = "ch_vmPB9OEv05OzYA1";
      document.getElementById("restoreReceiptBtn").click();
      await new Promise(r => setTimeout(r, 80));
      const chErr = document.getElementById("restoreReceiptError")?.textContent?.trim() || "";
      const chErrHidden = document.getElementById("restoreReceiptError")?.classList?.contains("hidden");

      inp.value = "bad_id_123";
      document.getElementById("restoreReceiptBtn").click();
      await new Promise(r => setTimeout(r, 80));
      const badErr = document.getElementById("restoreReceiptError")?.textContent?.trim() || "";
      document.getElementById("closePaywallX").click();

      return { appNetCalls, cubicCase, cubicShaker, unitsCase, calcTextMetric, peakOptionsMetric, uploadedKpiBilled, chErr, chErrHidden, badErr };
    }`);

    const cdpAppRequests = cdp.events
      .filter((e) => e.method === "Network.requestWillBeSent")
      .map((e) => e.params.request.url)
      .filter((u) => !u.includes("kaspersky-labs.com"));
    assert.equal(interactiveCheck.appNetCalls.length, 0, `App called fetch/sendBeacon during audit: ${JSON.stringify(interactiveCheck.appNetCalls)}`);
    assert.equal(cdpAppRequests.length, 0, `Expected 0 app network requests during local audit/interactions, got: ${JSON.stringify(cdpAppRequests)}`);
    assert.equal(serverRequestLog.length, 0, `Expected 0 server requests during audit, got: ${JSON.stringify(serverRequestLog)}`);
    assert.equal(interactiveCheck.uploadedKpiBilled, "$25.00", "Local DataTransfer CSV upload must score $25.00 offline with 0 network egress");
    assert.notEqual(interactiveCheck.cubicCase, interactiveCheck.unitsCase, "#cogs CUBIC per-unit cost must differ from UNITS");
    assert.notEqual(interactiveCheck.cubicCase, interactiveCheck.cubicShaker, "#cogs CUBIC per-unit cost must differentiate cartons");
    assert.ok(!interactiveCheck.calcTextMetric.includes("$"), `Metric calculator leaked hardcoded $: ${interactiveCheck.calcTextMetric}`);
    for (const lbl of interactiveCheck.peakOptionsMetric) {
      assert.ok(!lbl.includes("$"), `Peak option leaked hardcoded $ in Metric mode: ${lbl}`);
    }
    assert.equal(interactiveCheck.chErrHidden, false);
    assert.ok(interactiveCheck.chErr.includes("Public checkout IDs (ch_...) cannot unlock exports"));
    assert.ok(interactiveCheck.badErr.includes("Invalid format"));

    // Gate 3 & Gate 5: Comparison table, zero overflow (1440x900 & 390x844), zero cross-brand links
    const ALL_CANONICAL_ROUTES = [
      "/",
      "/tools/2026-peak-surcharge-calculator",
      "/tools/shipbob-storage-honeycombing-calculator",
      "/tools/3pl-dispute-letter-generator",
      "/audit3pl-implentio-alternative/",
      "/shipbob-wro-uro-receiving-fees/",
      "/shipbob-15-oz-residential-surcharge-cliff/",
      "/shipbob-dim-weight-calculator/",
      "/shipbob-clause-5-7-dispute/",
      "/3pl-landed-cogs-quickbooks-xero/",
      "/privacy/",
      "/terms/"
    ];

    const VIEWPORTS = [
      { name: "desktop", width: 1440, height: 900, mobile: false },
      { name: "mobile", width: 390, height: 844, mobile: true }
    ];

    for (const vp of VIEWPORTS) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.mobile
      });
      for (const route of ALL_CANONICAL_ROUTES) {
        await navigateAndWait(`${baseUrl}${route}`);
        const routeErrors = getFatalConsoleErrors();
        assert.equal(routeErrors.length, 0, `[${vp.name} ${route}] Console/page errors: ${JSON.stringify(routeErrors)}`);
        const layoutCheck = await cdp.evalAsync(`() => {
          const comp = document.getElementById("comparison");
          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            hasComparison: Boolean(comp && comp.innerText.includes("FulfillAudit (Local Browser RAM)") && comp.innerText.includes("ChatGPT / Cloud AI Chatbots")),
            badLinks: document.querySelectorAll('a[href*="taxcleanza"], a[href*="pullthru"]').length
          };
        }`);
        assert.ok(layoutCheck.overflow <= 0, `[${vp.name} ${route}] Horizontal overflow detected: scrollWidth=${layoutCheck.scrollWidth} > innerWidth=${layoutCheck.innerWidth}`);
        assert.equal(layoutCheck.badLinks, 0, `[${vp.name} ${route}] Found taxcleanza/pullthru link`);
        if (route === "/") {
          assert.equal(layoutCheck.hasComparison, true, `[${vp.name}] Comparison table missing or incomplete on /`);
        }
      }
    }
    console.log("   PASS: [Gate 3] FulfillAudit vs ChatGPT table renders cleanly with 0 overflow (1440x900 & 390x844).");
    console.log("   PASS: [Gate 5] a[href*='taxcleanza'] and a[href*='pullthru'] counts are 0.");
    console.log("   PASS: [Gate 6] 0 console errors & 0 uncaught page errors across all 12 routes (1440x900 & 390x844).");

    // Gate 4: Canary PII + Paywall Leak Playwright test on / (desktop 1440x900)
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await navigateAndWait(`${baseUrl}/`);
    cdp.events = [];
    serverRequestLog.length = 0;

    const canaryCheck = await cdp.evalAsync(`async () => {
      const netCalls = [];
      const origFetch = window.fetch;
      const origBeacon = navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null;
      window.fetch = (...args) => { netCalls.push("fetch:" + String(args[0])); return origFetch(...args); };
      if (origBeacon) {
        navigator.sendBeacon = (...args) => { netCalls.push("beacon:" + String(args[0])); return origBeacon(...args); };
      }
      let clipboardText = "";
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (txt) => { clipboardText = String(txt || ""); }
        }
      });

      document.querySelector('[data-tpl="billing"]').disabled = false;
      const tplBtnSample = await (async () => {
        let dlText = "";
        const origCreate = URL.createObjectURL;
        URL.createObjectURL = (blob) => { dlText = blob; return origCreate(blob); };
        document.querySelector('.tplDownloadBtn[data-tpl="billing"]').click();
        const billingCsv = dlText ? await dlText.text() : "";
        URL.createObjectURL = origCreate;
        return billingCsv;
      })();

      const rows = tplBtnSample.trim().split(/\\r?\\n/);
      const canaryHeader = rows[0] + ",Customer Name,Shipping Address1,Customer Email,Tracking Number,SKU";
      const canaryRows = [
        canaryHeader,
        ...rows.slice(1).map((r) => r + ',"Jane Canary-Doe","42 Main Rd Sandton","jane.canary@acme.example","1Z999AA10123456784","SKU-ACME-SECRET-01"'),
        '2026-11-10,2026-11-10,2026-11-10,INV-CANARY,Warehouse,Charge,Shipping,ORD-998877,ORD-998877,WRO-WRO-7712,US-IL-CICERO,D2C,,,,,0.00,"Jane Canary-Doe","42 Main Rd Sandton","jane.canary@acme.example","1Z999AA10123456784","SKU-ACME-SECRET-01"'
      ];
      const dt = new DataTransfer();
      dt.items.add(new File([canaryRows.join("\\n")], "acme-shipbob-oct.csv", { type: "text/csv" }));
      const bf = document.getElementById("billingFile");
      bf.files = dt.files;
      bf.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise(r => setTimeout(r, 180));

      document.getElementById("copyAiTotalsBtn").click();
      await new Promise(r => setTimeout(r, 80));
      const aiToast = document.getElementById("toastText")?.textContent?.trim() || "";

      document.querySelector('#workspaceNav button[data-tab="notice"]').click();
      await new Promise(r => setTimeout(r, 60));
      document.getElementById("copyNoticeBtn").click();
      await new Promise(r => setTimeout(r, 60));
      const paywallOpenedFromNotice = !document.getElementById("paywallModal").classList.contains("hidden");
      document.getElementById("closePaywallX").click();

      return { netCalls, clipboardText, aiToast, paywallOpenedFromNotice };
    }`);

    const gate4NetReqs = cdp.events
      .filter((e) => e.method === "Network.requestWillBeSent")
      .map((e) => e.params.request.url)
      .filter((u) => !u.includes("kaspersky-labs.com"));
    assert.equal(canaryCheck.netCalls.length, 0, `Gate 4 fired fetch/beacon: ${JSON.stringify(canaryCheck.netCalls)}`);
    assert.equal(gate4NetReqs.length, 0, `Gate 4 fired browser requests: ${JSON.stringify(gate4NetReqs)}`);
    assert.equal(serverRequestLog.length, 0, `Gate 4 hit local server: ${JSON.stringify(serverRequestLog)}`);

    const clip = canaryCheck.clipboardText;
    assert.ok(clip.includes("$18,400.00"), `Clipboard missing $18,400.00: ${clip}`);
    assert.ok(clip.includes("$772.80"), `Clipboard missing $772.80: ${clip}`);
    assert.ok(clip.includes("Balanced GL Proof: DR Landed COGS") && clip.includes("DR Claims Receivable") && clip.includes("CR AP Clearing"), `Clipboard missing balanced GL proof: ${clip}`);
    assert.ok(clip.includes("[SUMMARY ONLY"), `Clipboard missing [SUMMARY ONLY paywall footer: ${clip}`);
    assert.ok(canaryCheck.aiToast.includes("Copied executive totals (row-level claim evidence locked)"), `Unexpected preview AI toast: ${canaryCheck.aiToast}`);
    assert.equal(canaryCheck.paywallOpenedFromNotice, true, "Copy Markdown Notice button must still open $29 unlock modal in Preview Mode");

    for (const canary of ["Jane Canary-Doe", "42 Main Rd Sandton", "ORD-998877", "1Z999AA10123456784", "SKU-ACME-SECRET-01", "WRO-WRO-7712", "acme-shipbob-oct.csv", "jane.canary@acme.example"]) {
      assert.ok(!clip.includes(canary), `Gate 4 canary leak detected in AI clipboard output: ${canary}`);
    }
    assert.ok(!/\b\d{8,}\b/.test(clip), `Gate 4 leaked 8+ digit number: ${clip}`);
    assert.ok(!/\b1Z[0-9A-Z]{8,}\b/i.test(clip), `Gate 4 leaked UPS tracking pattern: ${clip}`);
    assert.ok(!/@/.test(clip), `Gate 4 leaked email pattern: ${clip}`);
    assert.ok(!/[a-z0-9_-]+\.(?:csv|xlsx)\b/i.test(clip), `Gate 4 leaked .csv/.xlsx filename: ${clip}`);
    console.log("   PASS: [Gate 4] Canary PII + Paywall leak test passed (0 network egress, exact totals + [SUMMARY ONLY, 0 canary/tracking/filename/email leaks).");

    // B. Interactive QA on all 3 new /tools/* pages
    await navigateAndWait(`${baseUrl}/tools/2026-peak-surcharge-calculator`);
    assert.equal(getFatalConsoleErrors().length, 0);
    const tool1Res = await cdp.evalAsync(`async () => {
      document.getElementById("pkCarrier").value = "FEDEX";
      document.getElementById("pkCarrier").dispatchEvent(new Event("change", { bubbles: true }));
      const fedexOut = document.getElementById("pkTotalPerParcel").textContent;
      document.getElementById("pkUnitSystem").value = "metric";
      document.getElementById("pkUnitSystem").dispatchEvent(new Event("change", { bubbles: true }));
      const metricText = document.querySelector("main")?.innerText || "";
      document.getElementById("pkShipDate").value = "2027-01-25";
      document.getElementById("pkShipDate").dispatchEvent(new Event("change", { bubbles: true }));
      const offOut = document.getElementById("pkTotalPerParcel").textContent;
      return { h1: document.querySelector("h1")?.textContent?.trim(), fedexOut, offOut, hasDollarMetric: document.getElementById("lblPkBaseRate").textContent.includes("$") };
    }`);
    assert.ok(tool1Res.h1.includes("2026 Peak Surcharge Calculator"));
    assert.equal(tool1Res.fedexOut, "$12.65 / parcel");
    assert.equal(tool1Res.offOut, "£0.00 / parcel");
    assert.equal(tool1Res.hasDollarMetric, false);

    await navigateAndWait(`${baseUrl}/tools/shipbob-storage-honeycombing-calculator`);
    assert.equal(getFatalConsoleErrors().length, 0);
    const tool2Res = await cdp.evalAsync(`async () => {
      return {
        h1: document.querySelector("h1")?.textContent?.trim(),
        annual: document.getElementById("hcTotalAnnualOut")?.textContent?.trim(),
        cliff: document.getElementById("hcResCliffCard")?.textContent?.trim()
      };
    }`);
    assert.ok(tool2Res.h1.includes("Storage Honeycombing"));
    assert.ok(tool2Res.cliff.includes("15.01–15.99 oz Residential Cliff Alert"));

    await navigateAndWait(`${baseUrl}/tools/3pl-dispute-letter-generator`);
    assert.equal(getFatalConsoleErrors().length, 0);
    const tool3Res = await cdp.evalAsync(`async () => {
      document.getElementById("dlTemplate").value = "WRO_URO";
      document.getElementById("dlTemplate").dispatchEvent(new Event("change", { bubbles: true }));
      return {
        h1: document.querySelector("h1")?.textContent?.trim(),
        letter: document.getElementById("dlPreview")?.value || ""
      };
    }`);
    assert.ok(tool3Res.h1.includes("3PL Billing Dispute") && tool3Res.h1.includes("Letter Generator"));
    assert.ok(tool3Res.letter.includes("$25/day Lack-of-WRO"));

    console.log("   OK: Headless Chrome CDP confirmed 0 audit network egress, 0 console errors, Metric $0-leak, #cogs Cubic != Units, ch_ rejection UX & all 3 tools.");
  } finally {
    if (cdp) cdp.close();
    try { chromeProc.kill("SIGKILL"); } catch {}
    await new Promise((r) => setTimeout(r, 250));
    try { fs.rmSync(tempProfile, { recursive: true, force: true }); } catch {}
  }
}

async function main() {
  const pythonCmd = process.platform === "win32" ? "python" : "python3";
  runCmd(pythonCmd, ["tools/generate_q4_sample_csvs.py"]);
  runCmd("node", ["tools/build_client_bundle.mjs"]);
  runCmd("node", ["tests/test_worker_and_rules.mjs"]);
  checkStaticAudits();

  const { server, baseUrl, serverRequestLog } = await startLocalWorkerServer();
  try {
    console.log("-> [Verify 2] Verifying HTTP 200 SEO, Crawler Content-Type, Static HTML, JSON-LD & 404 Gates...");
    const CANONICAL_ROUTES = [
      "/",
      "/tools/2026-peak-surcharge-calculator",
      "/tools/shipbob-storage-honeycombing-calculator",
      "/tools/3pl-dispute-letter-generator",
      "/audit3pl-implentio-alternative/",
      "/shipbob-wro-uro-receiving-fees/",
      "/shipbob-15-oz-residential-surcharge-cliff/",
      "/shipbob-dim-weight-calculator/",
      "/shipbob-clause-5-7-dispute/",
      "/3pl-landed-cogs-quickbooks-xero/",
      "/privacy/",
      "/terms/"
    ];

    const robotsRes = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    assert.ok((robotsRes.headers.get("content-type") || "").startsWith("text/plain"), "robots.txt must be text/plain");
    assert.ok(!(robotsRes.headers.get("x-robots-tag") || "").toLowerCase().includes("noindex"));
    const robotsTxt = await robotsRes.text();
    for (const bot of ["Googlebot", "bingbot", "Applebot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User", "GPTBot", "ClaudeBot", "Google-Extended", "Disallow: /api/", "https://fulfillaudit.com/sitemap.xml"]) {
      assert.ok(robotsTxt.includes(bot), `robots.txt missing ${bot}`);
    }

    const llmsRes = await fetch(`${baseUrl}/llms.txt`);
    assert.equal(llmsRes.status, 200);
    assert.ok((llmsRes.headers.get("content-type") || "").startsWith("text/plain"), "llms.txt must be text/plain");
    const llmsTxt = await llmsRes.text();
    assert.ok(llmsTxt.includes("/tools/2026-peak-surcharge-calculator") && llmsTxt.includes("$29"), "llms.txt incomplete");

    const smRes = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(smRes.status, 200);
    assert.ok((smRes.headers.get("content-type") || "").startsWith("application/xml"), "sitemap.xml must be application/xml");
    const smTxt = await smRes.text();
    assert.ok(!/<priority>|<changefreq>/i.test(smTxt), "sitemap.xml must omit <priority> and <changefreq>");
    for (const r of CANONICAL_ROUTES) {
      assert.ok(smTxt.includes(`<loc>https://fulfillaudit.com${r}</loc>`), `sitemap.xml missing <loc>https://fulfillaudit.com${r}</loc>`);
    }

    const res404File = await fetch(`${baseUrl}/404.html`, { redirect: "manual" });
    assert.equal(res404File.status, 200, "/404.html must exist and serve HTTP 200 directly");
    assert.ok((res404File.headers.get("content-type") || "").includes("text/html"));

    const missingRes = await fetch(`${baseUrl}/does-not-exist-check-404`, { redirect: "manual" });
    assert.equal(missingRes.status, 404, "Missing URL must return true HTTP 404 (not soft-404 200)");
    const missingBody = await missingRes.text();
    assert.ok(missingBody.includes("Page Not Found"), "HTTP 404 response must serve branded 404.html");
    console.log("   PASS: [Gate 1] All 9 routes + /robots.txt, /sitemap.xml, /llms.txt, /404.html return expected status & Content-Type; missing URL returns HTTP 404.");

    const seenTitles = new Set();
    const seenH1 = new Set();
    const canonicalSet = new Set(CANONICAL_ROUTES);
    for (const route of CANONICAL_ROUTES) {
      const r = await fetch(`${baseUrl}${route}`, { redirect: "manual" });
      assert.equal(r.status, 200, `${route} must return HTTP 200 directly`);
      assert.ok((r.headers.get("content-type") || "").includes("text/html"), `${route} must serve text/html`);
      assert.ok(!(r.headers.get("x-robots-tag") || "").toLowerCase().includes("noindex"), `${route} must not set X-Robots-Tag: noindex`);
      const html = await r.text();

      const titleM = /<title>([\s\S]*?)<\/title>/i.exec(html);
      assert.ok(titleM && titleM[1].trim(), `${route} missing <title>`);
      const cleanTitle = titleM[1].trim();
      assert.ok(!seenTitles.has(cleanTitle), `Duplicate <title> on ${route}: ${cleanTitle}`);
      seenTitles.add(cleanTitle);

      const h1M = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
      assert.ok(h1M && h1M[1].trim(), `${route} missing <h1>`);
      const cleanH1 = h1M[1].replace(/<[^>]+>/g, "").trim();
      assert.ok(!seenH1.has(cleanH1), `Duplicate <h1> on ${route}: ${cleanH1}`);
      seenH1.add(cleanH1);

      assert.ok(html.includes(`<link rel="canonical" href="https://fulfillaudit.com${route}"`), `${route} missing exact canonical tag`);
      const ldM = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/i.exec(html);
      assert.ok(ldM, `${route} missing JSON-LD`);
      const ldJson = JSON.parse(ldM[1]);
      const ldStr = JSON.stringify(ldJson);
      assert.ok(!ldStr.includes("aggregateRating") && !ldStr.includes("reviewCount"), `${route} must not fabricate aggregateRating/reviewCount`);
      if (route.startsWith("/tools/")) {
        assert.ok(ldStr.includes("WebApplication") && ldStr.includes("BreadcrumbList") && ldStr.includes("FAQPage"), `${route} JSON-LD must include WebApplication, BreadcrumbList & FAQPage`);
      }

      const hrefRe = /href="(\/[^"#?]*)/g;
      let hm;
      while ((hm = hrefRe.exec(html))) {
        const href = hm[1];
        if (/\.(css|svg|png|xml|txt|ico)$/i.test(href)) continue;
        assert.ok(!href.endsWith(".html"), `Internal link must not end with .html: ${href} on ${route}`);
        assert.ok(canonicalSet.has(href), `Internal link ${href} on ${route} does not match canonical routes (redirect risk)`);
      }
    }
    console.log("   PASS: [Gate 2] Static HTML across all 9 routes has unique <title>, matching canonical, visible <h1>, valid JSON-LD, and canonical internal links.");

    await runBrowserAssertions(baseUrl, serverRequestLog);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }

  console.log("\nNPM RUN VERIFY PASSED (ALL GATES GREEN — 0 ERRORS)!");
}

main().catch((err) => {
  console.error("\nVERIFY FAILED:", err);
  process.exit(1);
});
