import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname, basename } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from '@playwright/test';

const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png',
};
const directories = process.argv.slice(2);
if (!directories.length) throw new Error('Pass one or more production build directories.');
const samples = 5;
const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const browser = await chromium.launch();

try {
  for (const directory of directories) {
    const assets = await readdir(resolve(directory, 'assets'));
    const entries = await Promise.all(assets.map(async filename => {
      const bytes = await readFile(resolve(directory, 'assets', filename));
      const zipped = /\.(?:js|css|svg)$/.test(filename) ? gzipSync(bytes) : null;
      return ['/assets/' + filename, { bytes, zipped }];
    }));
    const index = await readFile(resolve(directory, 'index.html'));
    const files = new Map(entries);
    files.set('/', { bytes: index, zipped: gzipSync(index) });
    const entryUrl = index.toString().match(/src="\.\/assets\/(index-[^"/]+\.js)"/)?.[1];
    const entry = files.get('/assets/' + entryUrl);
    if (!entry) throw new Error(`Unable to resolve catalog entry in ${directory}`);
    const server = createServer((request, response) => {
      const pathname = new URL(request.url, 'http://localhost').pathname;
      const file = files.get(pathname);
      if (!file) {
        // Return a production-like guest configuration without the app account API.
        if (pathname === '/api/config') return response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"guestAccess":true,"providers":[]}');
        return response.writeHead(404).end();
      }
      const useGzip = file.zipped && request.headers['accept-encoding']?.includes('gzip');
      const payload = useGzip ? file.zipped : file.bytes;
      response.writeHead(200, {
        'Content-Type': pathname === '/' ? contentTypes['.html'] : contentTypes[extname(pathname)] ?? 'application/octet-stream',
        'Content-Length': payload.length,
        ...(useGzip ? { 'Content-Encoding': 'gzip' } : {}),
      });
      response.end(payload);
    });
    await new Promise(done => server.listen(0, '127.0.0.1', done));
    const address = `http://127.0.0.1:${server.address().port}`;
    const observations = [];
    try {
      for (let i = 0; i < samples; i++) {
        const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        const page = await context.newPage();
        await page.goto(address + '/#curriculum');
        await page.getByRole('region', { name: 'Monograph catalog' }).getByRole('article').first().waitFor();
        const ready = await page.evaluate(() => performance.now());
        const initial = await page.evaluate(() => performance.getEntriesByType('resource').filter(entry => /\.js$/.test(entry.name))
          .map(entry => [entry.name.split('/').at(-1), entry.encodedBodySize]));
        await page.evaluate(() => { window.location.hash = 'course/radar/pulse-echo'; });
        const lab = page.getByRole('main').getByRole('region', { name: /pulse/i }).last();
        await lab.getByRole('slider').first().waitFor();
        const after = await page.evaluate(() => performance.getEntriesByType('resource').filter(entry => /\.js$/.test(entry.name))
          .map(entry => [entry.name.split('/').at(-1), entry.encodedBodySize]));
        const initialNames = new Set(initial.map(([name]) => name));
        observations.push({
          readyMs: Math.round(ready), initialJs: initial.reduce((sum, [, size]) => sum + size, 0),
          additionalRadarJs: after.filter(([name]) => !initialNames.has(name)).reduce((sum, [, size]) => sum + size, 0),
        });
        await context.close();
      }
    } finally {
      await new Promise(done => server.close(done));
    }
    console.log(JSON.stringify({
      build: basename(directory), entry: entry.bytes.length, entryGzip: entry.zipped.length,
      median: Object.fromEntries(Object.keys(observations[0]).map(key => [key, median(observations.map(row => row[key]))])),
      observations,
    }));
  }
} finally {
  await browser.close();
}
