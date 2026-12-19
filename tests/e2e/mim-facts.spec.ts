import AxeBuilder from '@axe-core/playwright';
import { devices, expect, test } from '@playwright/test';
import { open, useTheme } from './helpers';

// CEOS MIM database values come from the committed snapshot, so these run with MIM turned off.

test('product page shows a MIM missions and instruments panel with purple asterisks and a source footnote', async ({ page }) => {
	await open(page, '/products/landsat-c2-sr?v=1');
	const panel = page.locator('section[aria-labelledby="mim-heading"]');
	await expect(panel.getByRole('heading', { level: 2, name: /Missions and instruments/ })).toBeVisible();
	await expect(panel.getByRole('heading', { name: /^Landsat 8/ })).toBeVisible();
	await expect(panel.getByText('2013-02-11')).toBeVisible();
	await expect(panel.locator('.mim-legend')).toContainText('Every value in this section is from the CEOS MIM database');
	// Inside the panel the asterisks are decorative: the legend says it once for screen readers.
	await expect(panel.getByRole('heading', { level: 2 })).toHaveText('Missions and instruments*');
	const mark = panel.locator('.mim-mark').first();
	// The asterisk is purple (the --mim token), not the text colour.
	const colour = await mark.evaluate((el) => getComputedStyle(el).color);
	expect(colour).toBe('rgb(124, 58, 237)');
	const footnote = page.locator('.mim-footnote');
	await expect(footnote).toContainText('CEOS MIM Database, https://database.eohandbook.com');
	await expect(footnote).toContainText(/edition [0-9a-f]{8}, data as of \d{4}-\d{2}-\d{2}/);
	await expect(footnote.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/');
});

test('gap-filled values carry an asterisk; curated values do not', async ({ page }) => {
	await open(page, '/products/landsat-c2-sr?v=1');
	await page.getByRole('button', { name: 'Processing and encoding' }).click();
	await page.getByRole('button', { name: 'Missions and instruments', exact: true }).click();
	const resolution = page.locator('.fact', { hasText: 'Finest reported instrument resolution' });
	await expect(resolution).toContainText('15 m');
	await expect(resolution.locator('.mim-mark')).toHaveCount(1);
	const swath = page.locator('section[aria-labelledby="technical-heading"] .fact', { hasText: 'Swath width' });
	await expect(swath).toContainText('185 km (mission-level)');
	await expect(swath.locator('.mim-mark')).toHaveCount(0);
});

test('StriX shows its active MIM constellation alongside the completed demonstrators', async ({ page }) => {
	await open(page, '/products/synspective-strix-nrb?v=1');
	const panel = page.locator('section[aria-labelledby="mim-heading"]');
	await expect(panel.getByRole('heading', { name: /StriX Constellation/ })).toBeVisible();
	await expect(panel.getByText(/of \d+ planned/)).toBeVisible();
});

test('comparison adds MIM mission rows with asterisks and a footnote', async ({ page }) => {
	await open(page, '/shortlist?v=1&sl=landsat-c2-sr,catalyst-sentinel1-rtc&cmp=landsat-c2-sr,catalyst-sentinel1-rtc&fields=instrument,technical');
	const table = page.getByRole('table', { name: /Side-by-side comparison/ });
	const status = table.getByRole('row', { name: /^Mission status/ });
	await expect(status).toContainText('Landsat 8');
	await expect(status.locator('.mim-mark')).toHaveCount(2);
	await expect(page.locator('.mim-footnote')).toBeVisible();
});

test('the purple asterisk has no accessibility violations in either theme', async ({ page }) => {
	for (const theme of ['light', 'dark'] as const) {
		await useTheme(page, theme);
		await open(page, '/products/alos2-palsar2-25m-scansar-nrb?v=1');
		for (const toggle of await page.locator('section[aria-labelledby="mim-heading"] button.disclosure-toggle[aria-expanded="false"]').all()) await toggle.click();
		const results = await new AxeBuilder({ page }).include('section[aria-labelledby="mim-heading"]').include('.mim-footnote').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
		expect(results.violations.map((v) => `${theme} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
	}
});

test('missions still operating show a planned end of life, ended missions show their end of life', async ({ page }) => {
	await open(page, '/products/alos2-palsar2-25m-scansar-nrb?v=1');
	const alos = page.locator('section[aria-labelledby="mim-heading"] article', { has: page.getByRole('heading', { name: /^ALOS-2/ }) });
	await expect(alos).toContainText('Operational (extended)');
	await expect(alos).toContainText('Planned end of life');
	await open(page, '/products/landsat-c2-sr?v=1');
	const l5 = page.locator('section[aria-labelledby="mim-heading"] article', { has: page.getByRole('heading', { name: /^Landsat 5/ }) });
	await expect(l5.getByText('End of life', { exact: true })).toBeVisible();
});

test('provider branding flips to a credited satellite on hover and keyboard activation', async ({page}) => {
	await open(page, '/products/landsat-c2-sr?v=1');
	const mark = page.locator('.detail-head button.agency-mark');
	await mark.hover();
	await expect(mark).toHaveClass(/flipped/);
	await expect(mark).toHaveAccessibleName(/Landsat 9/);
	await expect.poll(() => mark.locator('.back img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
	await page.mouse.move(0, 0);
	await expect(mark).not.toHaveClass(/flipped/);
	await mark.press('Enter');
	await expect(mark).toHaveAttribute('aria-pressed','true');
	await mark.press('Space');
	await expect(mark).toHaveAttribute('aria-pressed','false');
});

test('local agency marks load within their bounds, including joint providers', async ({ page }) => {
	for (const [id, provider] of [
		['theos1-sr', 'GISTDA'],
		['radarsat1-nrb', 'NRCan/CSA'],
		['opera-rtc-sentinel1', 'NASA/JPL'],
		['aircas-l8-sr', 'AIR-CAS'],
		['catalyst-sentinel1-rtc', 'Catalyst/PCI']
	] as const) {
		await open(page, `/products/${id}?v=1`);
		const logo = page.locator('.detail-head').getByRole('img', { name: `${provider} logo` });
		await expect(logo).toBeVisible();
		await expect.poll(() => logo.evaluate((img: HTMLImageElement) => {
			const box = img.closest('.agency-mark')!.getBoundingClientRect();
			const rect = img.getBoundingClientRect();
			const local = img.src.startsWith('data:image/') || new URL(img.src).origin === location.origin;
			return local && img.complete && img.naturalWidth > 0 && rect.height <= 34 &&
				rect.top >= box.top && rect.bottom <= box.bottom && rect.left >= box.left && rect.right <= box.right;
		})).toBe(true);
	}
});

test('mission cards show credited pictures with their credit, and silhouettes otherwise', async ({ page }) => {
	await open(page, '/products/landsat-c2-sr?v=1');
	const l9 = page.locator('section[aria-labelledby="mim-heading"] article', { has: page.getByRole('heading', { name: /^Landsat 9/ }) });
	await expect(l9.getByRole('img', { name: 'Landsat 9 spacecraft' })).toBeVisible();
	await expect(l9.locator('figcaption')).toContainText('NASA');
	await open(page, '/products/alos2-palsar2-25m-scansar-nrb?v=1');
	const alos = page.locator('section[aria-labelledby="mim-heading"] article', { has: page.getByRole('heading', { name: /^ALOS-2/ }) });
	await expect(alos.getByRole('img', { name: 'ALOS-2 spacecraft silhouette' })).toBeVisible();
	await expect(alos.locator('figcaption')).toHaveText('Silhouette: CEOS MIM Database (CC BY 4.0)');
});

test.describe('on a touch screen', () => {
	const { defaultBrowserType: _ignored, ...iphone } = devices['iPhone 13'];
	test.use(iphone);
	test('wide agency branding flips on tap', async ({ page }) => {
		await open(page, '/products/alos2-palsar2-25m-scansar-nrb?v=1');
		const logo = page.locator('.detail-head').getByRole('img', { name: 'JAXA logo' });
		await logo.tap();
		await expect(logo).toBeInViewport({ ratio: 1 });
		const mark = page.locator('.detail-head button.agency-mark');
		await expect(mark).toHaveAttribute('aria-pressed','true');
		await mark.tap();
		await expect(mark).toHaveAttribute('aria-pressed','false');
	});
});

for (const [id, measurement, cycle] of [
	['radarsat1-nrb', 'Stripmap HH backscatter', '24 days'],
	['theos1-sr', 'B5 flags no data', '26 days']
]) {
	test('offline archive evidence for ' + id, async ({ page }) => {
		await open(page, '/products/' + id + '?v=1');
		await expect(page.locator('section[aria-labelledby="facts-heading"]')).toContainText(measurement!);
		const panel = page.locator('section[aria-labelledby="mim-heading"]');
		await expect(panel).toContainText('Mission complete');
		await expect(panel).toContainText(cycle!);
	});
}
