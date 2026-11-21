import { writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../../../.agents/playwright-core/node_modules/playwright/index.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const STORAGE_STATE_PATH = resolve(HERE, 'storageState.json');
const BASE_URL = 'https://ledgerix.vercel.app';
const DASHBOARD_URL = `${BASE_URL}/dashboard`;
const CDP_URL = 'http://localhost:9222';

let browser;
try {
  browser = await chromium.connectOverCDP(CDP_URL);
} catch (err) {
  console.error(`Could not connect to Brave at ${CDP_URL}.`);
  console.error('Did you launch Brave with --remote-debugging-port=9222 ?');
  console.error('Original error:', err.message);
  process.exit(1);
}

const contexts = browser.contexts();
const context = contexts[0] ?? await browser.newContext();

const page = await context.newPage();
await page.goto(DASHBOARD_URL, { waitUntil: 'networkidle' });

if (page.url().startsWith(`${BASE_URL}/sign-in`)) {
  console.error('Not authenticated. Sign in to ledgerix.vercel.app in Brave first, then re-run.');
  process.exit(2);
}

console.log('Authenticated. URL:', page.url());

const storage = await context.storageState();
await writeFile(STORAGE_STATE_PATH, JSON.stringify(storage, null, 2));
console.log('Saved storageState to', STORAGE_STATE_PATH);

await page.close();
await browser.close();