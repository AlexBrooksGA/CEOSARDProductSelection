import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { open, cards, useTheme } from './helpers';
import { chair } from '../../src/lib/domain/chair';

for (const [key, theme] of Object.entries(chair.priorities)) {
	for (const [topic, [title]] of Object.entries(theme.topics)) {
		test(theme.label + ' · ' + title + ' reaches a record in three clicks and returns by history', async ({ page }) => {
			await open(page, '/?embed=1&host=pilot');
			await page.getByRole('button', { name: new RegExp(theme.label) }).click();
			await expect(page.locator('h1')).toHaveText('What are you studying?');
			const row = page.locator('.answer').filter({ hasText: title });
			const count = parseInt(await row.locator('.quantity').innerText());
			await row.click();
			await expect(page.locator('#collection-heading')).toHaveText(title);
			await expect(page.locator('.banner p')).toContainText(count + ' candidate');
			if (topic === 'quality') {
				expect(count).toBe(0);
				await expect(page.getByText(/No assessed Aquatic Reflectance/)).toBeVisible();
				await expect(page.locator('#catalogue-others')).toBeVisible();
			} else {
				expect(count).toBeGreaterThan(0);
				await expect(cards(page)).toHaveCount(count);
			}
			await expect(cards(page).first()).toBeInViewport();
			await cards(page).first().locator('h3 a').click();
			await expect(page).toHaveURL(/products\//);
			await expect(page).toHaveURL(/host=pilot/);
			await page.goBack();
			await expect(page.locator('#collection-heading')).toHaveText(title);
			await page.goBack();
			await expect(page).toHaveURL(new RegExp('/explore/true-' + key));
			await expect(row).toBeVisible();
			await page.goBack();
			await expect(page.locator('.answer')).toHaveCount(2);
			await page.goForward();
			await expect(row).toBeVisible();
		});
	}
}
for (const [width, height] of [
	[390, 844],
	[820, 1040],
	[1366, 768]
] as const) {
	test('refine, reload, clear, advanced filters and return · ' + width, async ({ page }) => {
		await page.setViewportSize({ width, height });
		if (width === 820) await useTheme(page, 'dark');
		await open(page, '/?v=1&way=env&explore=green');
		await expect(page.locator('.answer').last()).toBeInViewport({ ratio: 1 });
		await page.locator('.answer').nth(1).click();
		await page.getByRole('button', { name: 'Recovery' }).click();
		await expect(cards(page)).toHaveCount(10);
		await page.reload();
		await expect(page.getByRole('button', { name: 'Recovery' })).toHaveAttribute('aria-pressed', 'true');
		await expect(cards(page)).toHaveCount(10);
		await page.getByRole('button', { name: 'Recovery' }).click();
		await expect(cards(page)).toHaveCount(22);
		await page.getByRole('button', { name: 'Forest loss' }).click();
		await expect(cards(page)).toHaveCount(19);
		await page.getByRole('button', { name: 'All', exact: true }).click();
		await expect(cards(page)).toHaveCount(22);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		const audit = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
		expect(audit.violations.map((v) => [v.id, v.nodes[0]?.target])).toEqual([]);
		await page.getByRole('button', { name: 'Advanced filters' }).click();
		await expect(page.getByLabel('Search product and mission names')).toBeVisible();
		await page.getByLabel('Search product and mission names').fill('Landsat');
		await expect(page).toHaveURL(/Landsat/);
		const count = await cards(page).count();
		expect(count).toBeLessThan(22);
		await page.getByText('Change topic', { exact: false }).click();
		await expect(page.locator('.quantity').nth(1)).toContainText(String(count));
		await page.locator('.back').click();
		await page.locator('.answer').first().click();
		await page.locator('.answer').first().click();
		await page.getByRole('button', { name: 'All themes' }).click();
		await expect(page.locator('.answer')).toHaveCount(2);
	});
}
test('direct link to results keeps a required limit and works without imagery', async ({ page }) => {
	await page.route('**/*.webp', (r) => r.abort());
	await open(page, '/?v=1&explore=forest&rev=req%3A5');
	await expect(page.locator('.banner')).toContainText('meet requirements');
	await expect(page.getByRole('heading', { name: /Need evidence/ })).toBeVisible();
	await page.getByRole('button', { name: 'Recovery' }).click();
	await expect(page).toHaveURL(/revisit-days=required-5/);
	await expect(page.locator('.banner img')).toHaveCount(0);
});
