// Exercise the real artifact at a nested mount on a plain static host with no SPA rewrites.
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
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
	const open = async () => {
		const page = await browser.newPage({ reducedMotion: 'reduce' });
		page.setDefaultTimeout(8000);
		const errors = [];
		page.on('pageerror', (error) => errors.push(error.message));
		page.on('response', (r) => {
			if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
		});
		return { page, errors, ready: () => page.waitForSelector('body[data-hydrated=true]') };
	};
	for (const way of ['v2', 'env']) {
		const { page, errors, ready } = await open();
		await page.goto(base + '?host=artifact&embed=1&v=1&way=' + way);
		await ready();
		if (way === 'env') {
			await page.locator('.answer').first().hover();
			await page.waitForSelector('.scene:not([data-scene="coast"]) img');
			await page.locator('.scene img').evaluate((img) => img.decode());
			await page.mouse.move(1, 1);
			await page.waitForSelector('.scene[data-scene="coast"] img');
			for (const choice of ['Oceans', 'Coasts and estuaries']) await page.locator('.answer').filter({ hasText: choice }).click();
			await page.waitForURL(/\/explore\/true-blue\/coasts-and-estuaries\?/);
			await page.locator('article.card h3 a').first().click();
			await page.waitForURL(/products\//);
			await page.reload();
			await ready();
			assert.equal(new URL(page.url()).searchParams.get('host'), 'artifact');
			await page.goBack();
			await page.waitForSelector('#collection-heading');
			await page.getByText('How these datasets were selected').click();
			await page.getByText('Refine with guided questions').click();
			for (const choice of ['Coastal mangrove', 'Both open', 'Map extent']) await page.locator('.answer').filter({ hasText: choice }).click();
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
		const family = 'surface-reflectance-and-radar';
		await page.waitForURL((url) => url.searchParams.get('family') === family);
		const check = (filters = { family }) => {
			const url = new URL(page.url());
			assert.ok(url.href.startsWith(base));
			for (const [k, v] of Object.entries({ host: 'artifact', embed: '1', ...filters })) assert.equal(url.searchParams.get(k), v);
		};
		check();
		await page.reload();
		await ready();
		check();
		await page.locator('article.card h3 a').first().click();
		await page.waitForURL(/products\//);
		await page.reload();
		await ready();
		// A product address names only the product; the search it came from stays in the tab.
		check({ family: null });
		assert.match(await page.locator('h1').innerText(), /ALOS/);
		await page
			.locator('nav')
			.getByRole('link', { name: /Shortlist/ })
			.click();
		await page.waitForURL(/shortlist/);
		check();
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

	// Links from the opening screen move within the page, and what they open survives a reload.
	for (const [link, address, heading] of [
		['.answer:has-text("True Blue")', 'explore/true-blue', /What are you studying/],
		['button.browse', 'catalogue', /Find CEOS-ARD data products/],
		['a.true-future-entry', 'true-future', /What on Earth/]
	]) {
		const { page, errors, ready } = await open();
		await page.goto(base);
		await ready();
		await page.evaluate(() => (window.sameDocument = true));
		await page.locator(link).click();
		await page.waitForURL(base + address);
		assert.match(await page.locator('h1').innerText(), heading);
		assert.equal(await page.evaluate(() => window.sameDocument), true, address + ' reloaded the page');
		await page.reload();
		await ready();
		assert.match(await page.locator('h1').innerText(), heading);
		assert.deepEqual(errors, []);
		await page.close();
	}
	console.log('opening links and reloads passed');

	// The artifact host passes only a plain #name into the page.
	{
		const { page, errors, ready } = await open();
		await page.goto(base + '#trust');
		await ready();
		await page.waitForURL(base + 'true-future/trust');
		await page.getByRole('button', { name: 'About half' }).click();
		assert.equal(await page.locator('h1').innerText(), 'Half.');
		await page.goto(base + '#true-future');
		await page.waitForURL(base + 'true-future');
		await page.goto(base + '#careers');
		await page.waitForURL(base + 'true-future/pictures');
		await page.goto(base + 'true-future/fields/');
		await page.waitForURL((url) => url.pathname === new URL(base + 'true-future').pathname);
		await page.goto(base + 'true-future/river/');
		await page.waitForURL(base + 'true-future/spot');
		await page.waitForFunction(() => document.querySelector('.view img')?.naturalWidth > 0);
		assert.deepEqual(errors, []);
		await page.close();
		console.log('named steps and moved addresses passed');
	}

	// Every emitted address opens directly, as a shared link would, and each product page shows its product.
	const names = new Map(JSON.parse(readFileSync('data/ceos_ard_products.json', 'utf8')).map((product) => [product.id, product.product_name]));
	const addresses = readdirSync(root, { recursive: true })
		.map((file) => file.split(sep).join('/'))
		.filter((file) => file.endsWith('/index.html'))
		.map((file) => file.slice(0, -'index.html'.length));
	const shown = new Set();
	let opened = 0;
	await Promise.all(
		[0, 1, 2, 3].map(async () => {
			const { page, errors, ready } = await open();
			for (let address; (address = addresses.pop()); opened += 1) {
				await page.goto(base + address);
				await ready();
				const heading = await page.locator('h1').first().innerText();
				assert.ok(heading, address + ' shows no content');
				assert.doesNotMatch(heading, /unavailable|not available|\b404\b/i, address);
				if (address.startsWith('products/')) shown.add(heading);
				assert.deepEqual(errors, [], address);
				// Later addresses must not inherit a search remembered from an earlier one.
				await page.evaluate(() => sessionStorage.clear());
			}
			await page.close();
		})
	);
	for (const name of names.values()) assert.ok(shown.has(name), name + ' has no page');
	for (const id of names.keys()) assert.ok(existsSync(resolve(root, 'products', id, 'index.html')), id + ' has no page at its catalogue ID');
	console.log(opened + ' addresses opened directly');
} finally {
	await browser.close();
	server.close();
}
