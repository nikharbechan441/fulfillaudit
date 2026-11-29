import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, '..');
const CLIENT_DIR = join(ROOT_DIR, 'src', 'client');
const SITEMAP_PATH = join(CLIENT_DIR, 'sitemap.xml');
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

async function findIndexNowKey() {
  const entries = await readdir(CLIENT_DIR, { withFileTypes: true });
  const matches = entries
    .filter((entry) => entry.isFile() && /^[a-f0-9]{32}\.txt$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort();

  if (matches.length === 0) {
    throw new Error(`No 32-char hex IndexNow key file (<key>.txt) found in ${CLIENT_DIR}`);
  }
  if (matches.length > 1) {
    throw new Error(`Expected 1 IndexNow key file in ${CLIENT_DIR}, found ${matches.length}: ${matches.join(', ')}`);
  }

  const filename = matches[0];
  const key = (await readFile(join(CLIENT_DIR, filename), 'utf8')).trim();
  const expectedKey = filename.replace(/\.txt$/i, '');
  if (key !== expectedKey) {
    throw new Error(`IndexNow key file ${filename} content (${key}) does not match filename (${expectedKey})`);
  }
  return key;
}

async function readSitemapUrls() {
  const xml = await readFile(SITEMAP_PATH, 'utf8');
  const urls = [];
  const locPattern = /<loc>\s*([^<\s]+)\s*<\/loc>/gi;
  let match;
  while ((match = locPattern.exec(xml)) !== null) {
    urls.push(match[1].trim());
  }
  if (urls.length === 0) {
    throw new Error(`No <loc> URLs found in ${SITEMAP_PATH}`);
  }
  return urls;
}

async function main() {
  const key = await findIndexNowKey();
  const urlList = await readSitemapUrls();
  const firstUrl = new URL(urlList[0]);
  const host = firstUrl.host;
  const origin = firstUrl.origin;
  const keyLocation = `${origin}/${key}.txt`;

  for (const url of urlList) {
    if (new URL(url).host !== host) {
      throw new Error(`Sitemap URL ${url} does not match primary host ${host}`);
    }
  }

  const keyRes = await fetch(keyLocation, { method: 'GET' });
  const keyBody = (await keyRes.text()).trim();
  if (keyRes.status !== 200 || keyBody !== key) {
    throw new Error(
      `Live key verification failed at ${keyLocation}: HTTP ${keyRes.status}, body length ${keyBody.length}`
    );
  }
  console.log(`Verified live IndexNow key file: ${keyLocation} -> HTTP ${keyRes.status}`);

  const payload = { host, key, keyLocation, urlList };
  const pingRes = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const pingBody = (await pingRes.text()).trim();

  if (pingRes.status !== 200 && pingRes.status !== 202) {
    throw new Error(
      `IndexNow submission failed: HTTP ${pingRes.status}${pingBody ? ` - ${pingBody}` : ''}`
    );
  }

  console.log(`IndexNow accepted: HTTP ${pingRes.status}${pingBody ? ` (${pingBody})` : ''}`);
  console.log(`Submitted ${urlList.length} URLs for ${host}:`);
  for (const url of urlList) {
    console.log(`  - ${url}`);
  }
}

main().catch((err) => {
  console.error(`ERROR: ${err.message}`);
  process.exit(1);
});
