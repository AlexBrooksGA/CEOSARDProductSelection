// Exercise the real artifact at a nested mount on a plain static host with no SPA rewrites.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve('artifact-build');
const mime = {
	'.js': 'text/javascript',
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css',
	'.webp': 'image/webp',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.woff2': 'font/woff2'
};
const server = createServer((req, res) => {
	const url = new URL(req.url, 'http://localhost');
	if (!url.pathname.startsWith('/preview/')) return res.writeHead(404).end();
	let path = resolve(root, url.pathname.slice(9));
	if (path !== root && !path.startsWith(root + sep)) return res.writeHead(404).end();
	try {
		if (statSync(path).isDirectory()) {
			if (!url.pathname.endsWith('/')) return res.writeHead(301, { Location: url.pathname + '/' + url.search }).end();
			path = resolve(path, 'index.html');
		}
		const body = readFileSync(path);
		res.writeHead(200, { 'Content-Type': mime[extname(path)] ?? 'application/octet-stream' }).end(body);
	} catch {
		res.writeHead(404).end();
	}
});
const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH, args: ['--disable-3d-apis'] });
try {
	await new Promise((done) => server.listen(0, '127.0.0.1', done));
	const base = 'http://127.0.0.1:' + server.address().port + '/preview/';
	for (const way of ['v2', 'env']) {
		const page = await browser.newPage({ reducedMotion: 'reduce' });
		page.setDefaultTimeout(8000);
		const errors = [];
		page.on('pageerror', (error) => errors.push(error.message));
		page.on('response', (r) => {
			if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
		});
		const ready = () => page.waitForSelector('body[data-hydrated=true]');
		await page.goto(base + '?host=artifact&embed=1&v=1&way=' + way);
		await ready();
		if (way === 'env') {
			await page.locator('.answer').first().hover();
			await page.waitForSelector('.scene:not([data-scene="coast"]) img');
			await page.locator('.scene img').evaluate((img) => img.decode());
			await page.mouse.move(1,1);
			await page.waitForSelector('.scene[data-scene="coast"] img');
			for (const choice of ['Oceans', 'Coasts and estuaries'])
 await page.locator('.answer').filter({hasText:choice}).click();
 await page.waitForURL(/explore=coasts/);
 await page.locator('article.card h3 a').first().click();
 await page.waitForURL(/products\//);
 await page.reload();
 await ready();
 assert.equal(new URL(page.url()).searchParams.get('host'),'artifact');
 await page.goBack();
 await page.waitForSelector('#collection-heading');
 await page.getByText('How these datasets were selected').click();
 await page.getByText('Refine with guided questions').click();
 for (const choice of ['Coastal mangrove', 'Both open', 'Map extent'])
				await page.locator('.answer').filter({ hasText: choice }).click();
		} else {
			for (const [question, answer] of [
				['What is your work', 'water and wetlands'],
				['What do you need', 'surface water and flooding']
			]) {
				await page.getByRole('button', { name: new RegExp('^' + question) }).click();
				await page.getByRole('option', { name: new RegExp('^' + answer) }).click();
			}
		}
		await page.getByRole('button', { name: 'Find candidate products' }).click();
		await page.waitForURL((url) => url.searchParams.get('fam') === 'sr-sar');
		const check = () => {
			const url = new URL(page.url());
			assert.ok(url.href.startsWith(base));
			for (const [k, v] of [
				['host', 'artifact'],
				['embed', '1'],
				['fam', 'sr-sar']
			])
				assert.equal(url.searchParams.get(k), v);
		};
		check();
		await page.reload();
		await ready();
		check();
		await page.locator('article.card h3 a').first().click();
		await page.waitForURL(/products\//);
		await page.reload();
		await ready();
		check();
		assert.match(await page.locator('h1').innerText(), /ALOS/);
		await page
			.locator('nav')
			.getByRole('link', { name: /Shortlist/ })
			.click();
		await page.waitForURL(/shortlist/);
		await page.reload();
		await ready();
		check();
		assert.equal(await page.locator('h1').innerText(), 'Your shortlist');
		await page.goto(base + 'monitoring/');
		await ready();
		assert.match(await page.locator('h1').innerText(), /C-QAS monitoring/);
		assert.deepEqual(errors, []);
		console.log(way + ' nested artifact, product, shortlist and monitoring passed');
		await page.close();
	}
} finally {
	await browser.close();
	server.close();
}
