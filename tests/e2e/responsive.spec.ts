import { expect, test, type Page } from '@playwright/test';
import { open } from './helpers';

// Window sizes are what the browser leaves for the page, not the full screen.
const product = '/products/landsat-c2-sr?v=1';
const compare = '/shortlist?v=1&cmp=landsat-c2-sr,sentinel2-level2a,enmap-l2a';
const noSidewaysScroll = async (page: Page) =>
	expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

test('small laptops show products and lesson controls without scrolling', async ({ page }) => {
	for (const [width, height] of [[1280, 600], [1366, 641], [1536, 730]] as const) {
		await page.setViewportSize({ width, height });
		await open(page, '/catalogue');
		await expect(page.locator('article.card h3').first()).toBeInViewport({ ratio: 1 });
		await open(page, '/true-future/start');
		await expect(page.getByRole('button', { name: 'No idea yet' })).toBeInViewport({ ratio: 1 });
		await expect(page.getByRole('link', { name: 'Show me a different picture' })).toBeInViewport({ ratio: 1 });
	}
});

test('the header stays on one row and never covers a section heading', async ({ page }) => {
	for (const width of [768, 820, 911, 1024, 1080, 1280]) {
		await page.setViewportSize({ width, height: 700 });
		await open(page, product);
		const header = page.locator('.site-header');
		expect((await header.boundingBox())!.height, String(width)).toBeLessThan(60);
		await page.getByRole('link', { name: 'Specifications' }).click();
		const heading = (await page.locator('#facts-heading').boundingBox())!;
		expect(heading.y, String(width)).toBeGreaterThanOrEqual((await header.boundingBox())!.height);
		await noSidewaysScroll(page);
	}
	await page.setViewportSize({ width: 844, height: 340 });
	await expect(page.locator('.site-header')).toHaveCSS('position', 'relative');
});

test('the monitoring page lines up with the header', async ({ page }) => {
	await open(page, '/monitoring');
	expect((await page.getByRole('heading', { level: 1 }).boundingBox())!.x).toBe((await page.locator('.header-inner').boundingBox())!.x);
});

test('chart points keep their shape', async ({ page }) => {
	await open(page, '/true-future/slope-graph');
	for (const point of await page.locator('.point').all()) {
		const { width, height } = (await point.boundingBox())!;
		expect(Math.abs(width - height)).toBeLessThan(1);
	}
});

test('phones get readable fields, full-size targets and small photos', async ({ browser, baseURL }) => {
	const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
	const page = await context.newPage();
	const photo = page.waitForRequest(/coasts.*\.webp$/);
	await open(page, '/explore/true-blue/coasts-and-estuaries');
	expect((await photo).url()).toContain('coasts-small.webp');

	for (const path of ['/catalogue', '/true-future/share']) {
		await open(page, path);
		if (path === '/catalogue') await page.getByRole('button', { name: 'Search, criteria and profiles' }).click();
		const sizes = await page.locator('main :is(select, textarea, input:not([type=checkbox], [type=file]))').evaluateAll((fields) => fields.map((el) => parseFloat(getComputedStyle(el).fontSize)));
		expect(sizes.length).toBeGreaterThan(0);
		expect(Math.min(...sizes), path).toBeGreaterThanOrEqual(16);
	}

	await open(page, product);
	expect((await page.locator('.jump a').first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
	await noSidewaysScroll(page);

	await open(page, compare);
	expect((await page.locator('.compare summary').first().boundingBox())!.height).toBeGreaterThanOrEqual(44);
	const corner = page.locator('.compare .corner');
	expect(await corner.evaluate((el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getClientRects().length; })).toBe(1);

	await open(page, '/true-future/trust');
	const picture = (await page.locator('.view .picture').boundingBox())!;
	expect((await page.locator('.brief').boundingBox())!.y).toBeGreaterThanOrEqual(picture.y + picture.height);
	await context.close();
});
