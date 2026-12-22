import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import products from '../../data/ceos_ard_products.json' with { type: 'json' };
import { browse, open, useTheme } from './helpers';

const key = 'ceos-ard:product-layout:v1';
const checkbox = (page: Page) => page.getByRole('checkbox', { name: 'Use new layout for all products' });
const landsat = '/products/landsat-collection-2-surface-reflectance';
const alos = '/products/alos-2-palsar-2-25m-scansar-nrb';
const sentinel = '/products/sentinel-2-level-2a';
const current = 'nav[aria-label="Product sections"] [aria-current="location"]';

test('every bundled product switches in place and preserves links and section targets', async ({ page }) => {
	test.setTimeout(120000);
	for (const product of products) {
		await open(page, '/products/' + product.id);
		await expect(checkbox(page)).not.toBeChecked();
		const targets = await page.locator('main [id]').evaluateAll(els => els.map(el => el.id));
		// Artwork and its credit links are intentionally replaced by the reviewed register.
		const urls = await page.locator('main a.external:not(figure a)').evaluateAll(els => els.map(el => el.getAttribute('href')));
		await checkbox(page).check();
		await expect(checkbox(page)).toBeFocused();
		await expect(page.locator(current)).toHaveCount(1);
		await expect(page.locator('h1')).toHaveText(product.product_name);
		await expect(page.locator('.jump')).toHaveCount(0);
		const ids = await page.locator('main [id]').evaluateAll(els => els.map(el => el.id));
		expect(new Set(ids).size, product.id).toBe(ids.length);
		expect(ids, product.id).toEqual(expect.arrayContaining(targets));
		const updated = await page.locator('main a.external').evaluateAll(els => els.map(el => el.getAttribute('href')));
		expect(urls.filter(url => !updated.includes(url)), product.id).toEqual([]);
		await expect(page.locator('.scale')).toHaveCount(product.id === 'landsat-c2-sr' ? 1 : 0);
		await checkbox(page).uncheck();
		await expect(page.locator('nav.jump')).toHaveCount(1);
	}
});

test('catalogue-wide choice, results history, shortlist, reload and a second tab', async ({ page, context }) => {
	await browse(page, '/?v=1&way=env&explore=all&res=pref:30');
	const results = page.url();
	const visit = async (path: string) => {
		const link = page.locator('article.card a.details[href*="' + path + '"]').first();
		await link.scrollIntoViewIfNeeded();
		await link.click({ force:true });
		// The results page has a heading too, so wait for the product's own address.
		await expect(page).toHaveURL(/\/products\//);
		await expect(page.locator('h1')).toBeVisible();
	};
	await visit(alos);
	await checkbox(page).check();
	await page.getByRole('link', { name: /Back to results/ }).click();
	await expect(page).toHaveURL(results);
	await expect(checkbox(page)).toHaveCount(0);
	await visit(sentinel);
	await expect(checkbox(page)).toBeChecked();
	await page.goBack();
	await visit(landsat);
	await page.reload();
	await expect(checkbox(page)).toBeChecked();
	await page.getByRole('button',{name:'Shortlist',exact:true}).click();
	await expect(page.getByRole('button',{name:/On shortlist/})).toHaveAttribute('aria-pressed','true');
	const other = await context.newPage();
	await open(other, alos);
	await expect(checkbox(other)).toBeChecked();
	await checkbox(page).uncheck();
	await expect(checkbox(other)).not.toBeChecked();
	expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
	await open(page, alos);
	await expect(page.locator('nav.jump')).toBeVisible();
});

test('storage denial retains a session preference during navigation', async ({ page }) => {
	await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
	await browse(page, '/?v=1&way=env&explore=all');
	await page.locator('a.details[href*="' + alos + '"]').first().click();
	await checkbox(page).check();
	await page.getByRole('link', { name:/Back to results/ }).click();
	await page.locator('a.details[href*="' + sentinel + '"]').first().click();
	await expect(checkbox(page)).toBeChecked();
	await open(page, '/products/not-in-catalogue');
	await expect(checkbox(page)).toHaveCount(0);
});

test('direct report fragment, selection, keyboard, hover, dismissal and scroll tracking', async ({ page }) => {
	await page.addInitScript(k => localStorage.setItem(k, 'new'), key);
	await open(page, landsat + '#cqas');
	await expect(page.locator(current)).toHaveAttribute('href','#cqas');
	const info = page.getByRole('button',{name:'About these C-QAS checks'});
	await info.hover();
	await expect(page.locator('#report-info')).toContainText('v5.0.2');
	await info.click();
	await page.locator('#report-info a').first().hover();
	await page.keyboard.press('Escape');
	await expect(info).toBeFocused();
	await expect(info).toHaveAttribute('aria-expanded','false');
	await info.press('Enter');
	await expect(page.locator('#report-info')).toBeVisible();
	await page.locator('#cqas-heading').click();
	await expect(page.locator('#report-info')).toBeHidden();
	await page.locator('.cq-strip button').first().click();
	await expect(page.locator('.cq-strip button').first()).toHaveAttribute('aria-pressed','true');
	await page.getByRole('radio',{name:'Advanced'}).check();
	await expect(page.locator('[data-mode="advanced"]')).toBeVisible();
	await expect(page.getByText('For the data provider')).toHaveCount(0);
	await expect(page.getByText('Simulated',{exact:true})).toBeVisible();
	await page.evaluate(() => window.scrollTo(0,document.body.scrollHeight));
	await expect(page.locator(current)).toHaveAttribute('href','#sources');
	expect(new URL(page.url()).hash).toBe('#cqas');
	await checkbox(page).uncheck();
	await expect(checkbox(page)).toBeFocused();
	await expect(page.locator('#cqas-heading')).toBeInViewport();
});

test('mission timeline selects the matching outline and observation, with optional measurements', async ({page}) => {
	await open(page, landsat);
	await checkbox(page).check();
	const profile = page.locator('#mission-profile');
	await expect(page.locator('.mission-row .bar')).toHaveCount(5);
	await expect(page.locator('.mission-row .bar.live')).toHaveCount(2);
	await expect(profile).toContainText('Landsat 9');
	const eight = page.locator('.mission-row').filter({hasText:'Landsat 8'});
	await eight.press('Enter');
	await expect(eight).toHaveAttribute('aria-pressed','true');
	await expect(profile.locator('img.silhouette')).toHaveAttribute('alt','Landsat 8 silhouette');
	await expect(profile).toContainText('North Stradbroke Island');
	await profile.locator('.enlarge').click();
	await expect(page.getByRole('dialog')).toContainText('OLI');
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toHaveCount(0);
	const disclosure = page.locator('.measurements').first();
	await expect(page.locator('.measurements[open]')).toHaveCount(0);
	await disclosure.locator('summary').click();
	await expect(disclosure.locator('li').first()).toBeVisible();
	await disclosure.locator('summary').click();
	await expect(disclosure.locator('li').first()).toBeHidden();
	await page.setViewportSize({width:390,height:850});
	await open(page, '/products/landsat-c2-st');
	await expect(profile).toContainText('Thermal infrared');
	await open(page, '/products/ga-sentinel1-nrb');
	await page.locator('.mission-row').filter({hasText:'Sentinel-1A'}).click();
	await expect(profile).toContainText('Stripmap radar');
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

for (const theme of ['light','dark'] as const) {
	test('responsive product layout and accessibility · ' + theme, async ({ page }) => {
		await useTheme(page, theme);
		await page.emulateMedia({ reducedMotion:'reduce' });
		await open(page, landsat);
		await checkbox(page).check();
		for (const width of [1280, 900, 640, 390]) {
			await page.setViewportSize({width,height:850});
			await page.getByRole('link', { name:'Missions & sensors',exact:true }).click();
			await expect(page.locator(current)).toHaveAttribute('href','#mission');
			expect(await page.evaluate(() => document.documentElement.scrollWidth), 'width ' + width).toBeLessThanOrEqual(width);
			await page.getByRole('link', { name:'Overview',exact:true }).click();
		}
		const results = await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
		expect(results.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
	});
}
