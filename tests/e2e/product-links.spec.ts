import { expect, test } from '@playwright/test';
import { open } from './helpers';
import products from '../../data/ceos_ard_products.json' with { type: 'json' };
import { productPath, productId } from '../../src/lib/domain/product-links';

test('catalogue paths resolve uniquely and old IDs still work', () => {
	for (const { id } of products) {
		expect(productId(productPath(id).split('/').pop()!)).toBe(id);
		expect(productId(id)).toBe(id);
	}
});

test('legacy coasts link opens a clean product URL and retains the return journey', async ({ page }) => {
	await open(page, '/products/opera-rtc-sentinel1?v=1&way=env&explore=coasts');
	await expect(page).toHaveURL(/\/products\/opera-rtc-sentinel-1$/);
	await expect(page.locator('h1')).toHaveText('OPERA RTC Sentinel-1');
	await page.reload();
	const back = page.getByRole('link', { name: /Back to results/ });
	await expect(back).toHaveAttribute('href', /coasts-and-estuaries/);
	await back.click();
	await expect(page).toHaveURL(/coasts-and-estuaries/);
});
