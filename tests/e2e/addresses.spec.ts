import { test, expect } from '@playwright/test';
import { open } from './helpers';
import { topics } from '../../src/lib/domain/chair';
import { collectionFor } from '../../src/lib/domain/collections';
import { screens } from '../../src/lib/true-future/journey';
import { productPath } from '../../src/lib/domain/product-links';
import products from '../../data/ceos_ard_products.json' with { type: 'json' };

test('all public pages support direct visits', async ({ request }) => {
	test.setTimeout(90000);
	const paths = ['/', '/catalogue', '/shortlist', '/monitoring', '/explore', '/results',
		'/explore/true-blue', '/explore/true-green',
		...['environment','questions','task','measurement'].flatMap(method => ['/guide/' + method, '/explore/by-' + method]),
		...products.map(p => productPath(p.id)),
		...Object.keys(screens).map(key => key === 'start' ? '/true-future' : '/true-future/' + key)];
	for (const id of Object.keys(topics)) {
		const item = collectionFor(id)!;
		const prefix = '/explore/true-' + item.priority + '/' + item.title.toLowerCase().replaceAll(' ', '-');
		paths.push(prefix, ...item.apps.map(app => prefix + '/' + app.name.toLowerCase().replaceAll(' ', '-')));
	}
	for (const path of paths) {
		const response = await request.get(path);
		expect(response.status(), path).toBe(200);
		expect(await response.text(), path).toContain('<main');
		await response.dispose();
	}
});

test('old application bookmarks become readable and retain filters', async ({ page }) => {
	await open(page, '/?v=1&way=env&explore=coasts&application=mangroves&rev=req:5');
	await expect(page).toHaveURL('/explore/true-blue/coasts-and-estuaries/mangroves?revisit-days=required-5');
	await page.reload();
	await expect(page.locator('#collection-heading')).toHaveText('Coasts and estuaries');
	await expect(page.locator('nav[aria-label="Main"] a').first()).toHaveAttribute('aria-current', 'page');
});

test('a shared comparison restores both products in a fresh tab', async ({ page, context }) => {
	await open(page, '/shortlist?v=1&sl=landsat-c2-sr,sentinel2-level2a&cmp=landsat-c2-sr,sentinel2-level2a');
	const shared = new URL(page.url());
	expect(shared.searchParams.getAll('compare')).toEqual(['landsat-collection-2-surface-reflectance','sentinel-2-level-2a']);
	const reader = await context.newPage();
	await open(reader, shared.href);
	await expect(reader.getByRole('table', { name: /Side-by-side comparison of 2 products/ })).toBeVisible();
});
