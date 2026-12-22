import { test, expect } from '@playwright/test';
import { open } from './helpers';
import { scenes, themeScenes, type Scene } from '../../src/lib/components/purpose/scenes';

for (const theme of ['blue', 'green']) {
	test(theme + ' · complete hover cycle, credits, keyboard selection and back', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await open(page, '/?v=1&way=env&explore=themes');
		await expect(page.locator('.pin')).toHaveCount(0);
		const row = page.locator('.answer').nth(theme === 'blue' ? 0 : 1);
		const scene = page.locator('.scene');
		const photos = themeScenes[theme]!;
		const seen: Scene[] = [];
		while (seen.length < photos.length) {
			await row.hover();
			await expect(scene).not.toHaveAttribute('data-scene', 'coast');
			const id = (await scene.getAttribute('data-scene')) as Scene;
			seen.push(id);
			await expect(page.locator('.attribution')).toContainText(scenes[id].place);
			await row.hover({ position: { x: 10, y: 10 } });
			await expect(scene).toHaveAttribute('data-scene', id);
			await page.mouse.move(1, 1);
			await expect(scene).toHaveAttribute('data-scene', 'coast');
		}
		expect([...seen].sort()).toEqual([...photos].sort());
		await page.getByRole('button', { name: 'Browse all products' }).focus();
		await page.keyboard.press('Tab');
		if (theme === 'green') await page.keyboard.press('Tab');
		await expect(scene).toHaveAttribute('data-scene', seen[0]!);
		await page.keyboard.press('Enter');
		await expect(page.locator('h1')).toHaveText('What are you studying?');
		await expect(scene).toHaveAttribute('data-scene', seen[0]!);
		await page.locator('.back').click();
		await expect(scene).toHaveAttribute('data-scene', 'coast');
	});
}

for (const look of ['a', 'b']) {
	test(look + ' · transient previews, committed sea ice and keyboard navigation', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: look === 'b' ? 'reduce' : 'no-preference' });
		await open(page, '/?v=1&look=' + look + '&way=env');
		const scene = page.locator('.scene');
		const expectScene = async (id: string) => {
			await expect(scene).toHaveAttribute('data-scene', id);
			await expect(scene.locator('img').last()).toHaveAttribute('src', new RegExp('/' + id + '\\.webp$'));
		};
		const row = (text: string) => page.locator('.answer').filter({ hasText: text });
		const url = page.url();
		await expectScene('coast');
		await row('Forests').hover();
		await expect(scene).not.toHaveAttribute('data-scene', 'coast');
		const green = (await scene.getAttribute('data-scene')) as Scene;
		expect(themeScenes.green).toContain(green);
		await row('Oceans').hover();
		await expect(scene).not.toHaveAttribute('data-scene', green);
		expect(themeScenes.blue).toContain(await scene.getAttribute('data-scene'));
		await page.mouse.move(1, 1);
		await expectScene('coast');
		expect(page.url()).toBe(url);
		await row('Oceans').hover();
		await expect(scene).not.toHaveAttribute('data-scene', 'coast');
		const blue = (await scene.getAttribute('data-scene')) as Scene;
		expect(themeScenes.blue).toContain(blue);
		await row('Oceans').click();
		await expect(page.locator('h1')).toHaveText('What are you studying?');
		await expectScene(blue);
		await expect(page.locator('.answer.pointed')).toHaveCount(0);
		await row('Polar').hover();
		await expectScene('ice');
		await page.mouse.move(1, 1);
		await expectScene(blue);
		await page.keyboard.press('Tab');
		await expectScene('coasts');
		await page.keyboard.press('Tab');
		await expectScene('ocean');
		await page.keyboard.press('Tab');
		await expectScene('ice');
		if (look === 'b') await expect(scene.locator('img')).toHaveCount(1);
		await page.keyboard.press('Enter');
		await expect(page.locator('h1')).toContainText('Polar regions and sea ice');
		await expect(page.locator('.banner')).toHaveAttribute('data-scene', 'ice');
		await expect(page.locator('.banner .credit')).toContainText('East Greenland');
		await page.reload();
		await expect(page.locator('.banner')).toHaveAttribute('data-scene', 'ice');
	});
}
test('late downloads cannot override the latest preview', async ({ page }) => {
	let release!: () => void;
	const delayed = new Promise<void>((resolve) => (release = resolve));
	await open(page, '/?v=1&way=env');
	await page.route(
		'**/*.webp',
		async (route) => {
			await delayed;
			await route.continue();
		},
		{ times: 1 }
	);
	const request = page.waitForRequest('**/*.webp');
	await page.locator('.answer').first().hover();
	const url = (await request).url();
	await page.locator('.answer').last().hover();
	await expect(page.locator('.scene')).not.toHaveAttribute('data-scene', 'coast');
	const latest = await page.locator('.scene').getAttribute('data-scene');
	const loaded = page.waitForResponse(url);
	release();
	await loaded;
	await expect(page.locator('.scene img')).toHaveCount(1);
	await expect(page.locator('.scene')).toHaveAttribute('data-scene', latest!);
});
test('touch commits directly without hover', async ({ browser, baseURL }) => {
	const page = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } });
	try {
		await open(page, '/?v=1&way=env&guide=env');
		for (const [choice, scene] of [
			['Forests', 'green'],
			['Ecosystem', 'conservation'],
			['Coastal mangrove', 'mangrove'],
			['Open water', 'water']
		] as const) {
			await page.locator('.answer').filter({ hasText: choice }).last().tap();
			if (scene === 'green') {
				await expect(page.locator('.scene')).not.toHaveAttribute('data-scene', 'coast');
				expect(themeScenes.green).toContain(await page.locator('.scene').getAttribute('data-scene'));
			} else await expect(page.locator('.scene')).toHaveAttribute('data-scene', scene);
		}
	} finally {
		await page.close();
	}
});

test('wide pilot and catalogue scale with the display and align with the header', async ({ page }) => {
	await page.setViewportSize({ width: 2560, height: 1440 });
	await open(page, '/?v=1&way=env&look=a');
	await page.evaluate(() => document.fonts.ready);
	const picker = page.getByRole('button', { name: /Ways to explore/ });
	await picker.focus();
	await expect(picker).toHaveCSS('outline-style', 'solid');
	const frame = page.locator('.opening .wrap');
	expect((await frame.boundingBox())!.width).toBeGreaterThan(1500);
	expect((await frame.boundingBox())!.x).toBe((await page.locator('.header-inner').boundingBox())!.x);
	await picker.press('ArrowDown');
	await expect(page.getByRole('listbox')).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Enter');
	await expect(page.locator('.toolbar .method')).toHaveText('Start with my task');
	for (const [width, height] of [
		[2560, 1440],
		[1920, 1080],
		[1536, 864],
		[1366, 768]
	] as const) {
		await page.setViewportSize({ width, height });
		await expect(page.locator('.answer').last()).toBeInViewport({ ratio: 1 });
		await expect(page.locator('.attribution')).toBeInViewport({ ratio: 1 });
	}
	await page.setViewportSize({ width: 1920, height: 1080 });
	await page.getByRole('button', { name: 'Browse all products' }).click();
	const catalogue = (await page.locator('.frame.page').boundingBox())!;
	expect(catalogue.width).toBeGreaterThan(1500);
	expect(catalogue.width).toBe((await page.locator('.header-inner').boundingBox())!.width);
});
