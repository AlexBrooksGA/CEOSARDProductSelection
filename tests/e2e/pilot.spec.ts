import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { open, cards, useTheme } from './helpers';
const answer = async (page: Page, ...steps: string[]) => {
	for (const step of steps) await page.locator('.answer').filter({ hasText: step }).click();
};
const switchWay = async (page: Page, name: RegExp) => {
	await page.getByRole('button', { name: /Ways to explore/ }).click();
	await page.getByRole('option', { name }).click();
};
const apply = async (page: Page) => {
	await page.getByRole('button', { name: 'Find candidate products' }).click();
	await expect(page.locator('#study-heading')).toBeVisible();
};
const widths = { env: 390, task: 820, measure: 1440 };
for (const look of ['a', 'b']) {
	for (const way of ['env', 'task', 'measure'] as const) {
		test(look + ' / ' + way + ' — mangrove, embed parameters, refresh, history', async ({ page }) => {
			const width = widths[way];
			await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
			await page.emulateMedia({ reducedMotion: 'reduce' });
			if (look === 'b') await useTheme(page, 'dark');
			const errors: string[] = [];
			page.on('pageerror', (e) => errors.push(e.message));
			await open(page, '/?host=preview&v=1&way=' + way + '&look=' + look);
			await expect(page.locator('.answer').first()).toBeInViewport();
			await expect(page.getByRole('button', { name: 'Browse all products' })).toBeInViewport();
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
			const violations = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;
			expect(violations.map((v) => [v.id, v.nodes[0]?.target])).toEqual([]);
			if (way === 'env') {
				await answer(page, ...(look === 'a' ? ['Oceans', 'Coasts and estuaries'] : ['Forests, land', 'Ecosystem']));
				await page.getByRole('button', { name: 'Mangroves', exact: true }).click();
				await page.getByText('How these datasets were selected').click();
				await page.getByText('Refine with guided questions').click();
				await answer(page, 'Both open', 'Map extent');
			}
			if (way === 'task') await answer(page, 'Monitor', 'Coastal mangrove', 'Both open', 'A finished', 'Past and future', 'No preference');
			if (way === 'measure') await answer(page, 'Mangrove', 'Both open', 'and radar', 'Require revisit');
			await apply(page);
			await expect(page).toHaveURL(/family=surface-reflectance-and-radar/);
			await expect(page).toHaveURL(/host=preview/);
			if (way === 'measure') {
				await expect(page.getByRole('heading', { name: /Need evidence/ })).toBeVisible();
				await page.getByRole('button', { name: /Relax/ }).click();
				await expect(page).toHaveURL(/revisit-days=preferred-/);
				await page.locator('.page-head').getByText(/Undo/).click();
				await expect(page).toHaveURL(/revisit-days=required-/);
			}
			if (way === 'task') await expect(page.getByText('Finished result gap')).toBeVisible();
			if (way === 'env') await expect(page.getByText(look === 'a' ? /Start with inundation/ : /Start with vegetation/)).toBeVisible();
			await page.reload();
			await expect(page.locator('#study-heading')).toBeVisible();
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
			await page.goBack();
			if (way !== 'measure') await expect(page.locator('.opening')).toBeVisible();
			await page.goForward();
			await expect(cards(page).first()).toBeVisible();
			expect(errors).toEqual([]);
		});
	}
}
test('changing the method before applying keeps technical edits and asks only missing questions', async ({ page }) => {
	await open(page, '/?v=1&way=measure');
	await answer(page, 'Mangrove', 'Both open', 'and radar', 'Unknown');
	await page.getByText('Adjust requirements and preferences').click();
	await page.getByRole('button', { name: /^Spatial resolution/ }).click();
	const field = page.getByLabel('Spatial resolution limit in m');
	await field.fill('12');
	await field.press('Tab');
	await page.locator('.limits').getByRole('radio', { name: 'Required' }).check();
	await expect(page.locator('.plan')).toContainText('12 m · Required');
	await switchWay(page, /Start with my task/);
	await answer(page, 'Measure a quantity', 'Inputs I', 'validation plan', 'Regional coverage');
	await expect(page.locator('.plan')).toContainText('12 m · Required');
	await page.reload();
	await apply(page);
	await expect(page).toHaveURL(/resolution-metres=required-12/);
	await expect(page.locator('.page-head')).toContainText('Plan field validation');
});
test('failed imagery still allows the ocean route and unfiltered catalogue', async ({ page }) => {
	await page.route('**/coast.webp', (route) => route.abort());
	await open(page, '/?v=1&guide=env&way=env');
	await expect(page.getByText('Image unavailable')).toBeVisible();
	await answer(page, 'Oceans', 'Oceans');
	await expect(page.locator('.intro')).toContainText('no verified match');
	await page.getByRole('button', { name: 'View catalogue products' }).click();
	await expect(page.locator('#study-heading')).toHaveText('Oceans');
	await expect(page.getByRole('link', { name: /Explore the CEOS Database/ })).toHaveAttribute('href', 'https://database.eohandbook.com/');
	await expect(cards(page)).toHaveCount(28);
	await page.reload();
	await expect(cards(page)).toHaveCount(28);
});
test('switch and undo with comparison, notes, restart and summary', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await open(page, '/?v=1&guide=env&way=env&look=a');
	await answer(page, 'Oceans', 'Coasts and estuaries', 'Coastal mangrove', 'Both open', 'Map extent');
	await apply(page);
	for (const id of ['Landsat Collection 2 Surface Reflectance', 'Sentinel-2 Level-2A'])
		await page.getByRole('button', { name: 'Add to shortlist ' + id, exact: true }).click();
	await page
		.locator('nav')
		.getByRole('link', { name: /Shortlist/ })
		.click();
	await page.getByLabel('Investigation notes').fill('Private inlet');
	for (const id of ['Landsat Collection 2 Surface Reflectance', 'Sentinel-2 Level-2A'])
		await page.getByRole('button', { name: 'Compare ' + id, exact: true }).click();
	await page.locator('nav').getByText('Discover').click();
	await switchWay(page, /Start with my task/);
	await expect(page.getByRole('heading', { name: 'What do you need delivered?' })).toBeVisible();
	await page.getByRole('button', { name: 'Try versions' }).click();
	await page.getByRole('button', { name: 'B · Question first' }).click();
	await expect(page.locator('.paper')).toBeVisible();
	await page.getByRole('button', { name: 'Undo switch' }).click();
	await expect(page.locator('#study-heading')).toBeVisible();
	await switchWay(page, /Start with my task/);
	await answer(page, 'Inputs I', 'No preference');
	await apply(page);
	await expect(page).toHaveURL(/method=task/);
	await page.locator('.page-head').getByText(/Undo/).click();
	await expect(page).toHaveURL(/method=environment/);
	await expect(page).toHaveURL(/layout=question-first/);
	await page.getByRole('button', { name: 'Try versions' }).click();
	await page.getByText('Restart guided questions').click();
	await expect(page.locator('.answer').first()).toBeVisible();
	await page.getByText('Back to results').click();
	await page
		.locator('nav')
		.getByRole('link', { name: /Shortlist/ })
		.click();
	await expect(page.getByRole('table')).toBeVisible();
	await expect(page.getByLabel('Investigation notes')).toHaveValue('Private inlet');
	await page.getByRole('button', { name: 'Copy selection summary' }).click();
	await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('Comparison priority');
	expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Private inlet');
	expect(page.url()).not.toContain('Private');
});
test('wetland, forest and aquatic results use actual evidence', async ({ page }) => {
	await open(page, '/?v=1&way=task');
	await answer(page, 'Monitor', 'Seasonal', 'Inputs I', 'consistent archive', 'Regional');
	await apply(page);
	await expect(page).toHaveURL(/resolution-metres=preferred-30/);
	await expect(page).toHaveURL(/coverage=preferred-continental/);
	await expect(page.getByText(/annual mosaic blends/)).toBeVisible();
	await page.getByRole('button', { name: 'Try versions' }).click();
	await page.getByText('Restart guided questions').click();
	await switchWay(page, /Choose by measurement/);
	await answer(page, 'Forest', 'Optical', 'Require 10');
	await apply(page);
	await expect(page.locator('article.card').filter({ hasText: 'Landsat Collection 2 Surface Reflectance' })).toHaveCount(0);
	await page.getByRole('button', { name: /Relax spatial/ }).click();
	await expect(page.locator('article.card').filter({ hasText: 'Landsat Collection 2 Surface Reflectance' }).first()).toBeVisible();
	await page.getByRole('button', { name: 'Try versions' }).click();
	await page.getByText('Restart guided questions').click();
	await answer(page, 'Water colour', 'Aquatic', 'Unknown');
	await apply(page);
	await expect(page.locator('#results-heading')).toContainText('0 products');
	await page.getByRole('button', { name: /Browse other catalogue products/ }).click();
	await expect(page.getByRole('heading', { name: /Other catalogue products/ })).toBeFocused();
	await expect(cards(page).first()).toBeInViewport();
	await expect(cards(page)).toHaveCount(28);
	await expect(page.getByText(/No assessed Aquatic Reflectance/)).toBeVisible();
	await expect(page).toHaveURL(/family=aquatic-reflectance/);
});

test('picker, presets and coverage work on a phone, including undo', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/?v=1&guide=env&way=env&look=a');
	const ways = page.getByRole('button', { name: /Ways to explore/ });
	await ways.click();
	await expect(page.getByRole('option')).toHaveCount(4);
	const accessibility = async (selector: string) => {
		const audit = await new AxeBuilder({ page }).include(selector).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
		expect(audit.violations.map((v) => [v.id, v.nodes[0]?.target])).toEqual([]);
	};
	await accessibility('.ways');
	await expect(page.getByRole('option', { selected: true })).toContainText('Explore by environment');
	await page.keyboard.press('Escape');
	await expect(ways).toBeFocused();
	await answer(page, 'Forests, land', 'Agriculture');
	await page.getByText('Adjust requirements and preferences').click();
	const panel = page.locator('.limits');
	await panel.getByRole('button', { name: /Spatial resolution/ }).click();
	await panel.getByRole('button', { name: 'Set spatial resolution to 10 m' }).click();
	await panel.getByRole('radio', { name: 'Preferred' }).check();
	await panel.getByRole('button', { name: /Reported coverage/ }).click();
	await panel.getByRole('radio', { name: 'National' }).check();
	await panel.getByRole('radio', { name: 'Required' }).check();
	await expect(page.locator('.plan')).toContainText('National');
	await accessibility('.customise');
	await expect(page.locator('.plan')).toContainText('10 m');
	await expect(page.getByRole('button', { name: /View catalogue products/ })).toHaveCount(1);
	await panel.getByRole('button', { name: 'Undo technical edits' }).click();
	await expect(page.locator('.plan')).not.toContainText('National');
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
	await page.getByRole('button', { name: 'View catalogue products' }).click();
	await expect(page).toHaveURL(/study-priority=green&study-topic=farms/);
	await expect(cards(page)).toHaveCount(28);
	await cards(page)
		.first()
		.getByRole('button', { name: /Add to shortlist/ })
		.click();
	await cards(page)
		.first()
		.getByRole('link', { name: /Details/ })
		.click();
	await expect(page).toHaveURL(/products\//);
	await page.goBack();
	await expect(page.locator('#study-heading')).toHaveText('Agriculture');
	await expect(
		cards(page)
			.first()
			.getByRole('button', { name: /On shortlist/ })
	).toBeVisible();
});

for (const [priority, topic] of [
	['Oceans', 'Polar regions and sea ice'],
	['Forests, land', 'Land degradation']
] as const) {
	test(topic + ' reaches a reloadable catalogue with no implied application match', async ({ page }) => {
		await open(page, '/?v=1&look=b&way=env&guide=env&host=pilot');
		await answer(page, priority, topic);
		await expect(page.getByRole('link', { name: /Explore the CEOS Database/ })).toHaveCount(0);
		await page.getByRole('button', { name: 'View catalogue products' }).click();
		await expect(page.locator('#study-heading')).toHaveText(topic);
		await page.reload();
		await expect(page).toHaveURL(/host=pilot/);
		await expect(page.locator('#study-heading')).toHaveText(topic);
		await expect(cards(page)).toHaveCount(28);
		await page.getByRole('button', { name: 'Edit environment' }).click();
		await expect(page.locator('.opening h1')).toHaveText(topic);
	});
}
