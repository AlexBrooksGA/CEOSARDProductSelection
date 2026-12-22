import { expect, test } from '@playwright/test';
import { browse, open } from './helpers';

const ids = 'landsat-c2-sr,sentinel2-level2a,enmap-l2a';

test('collection cards use available space and reflow when filters open', async ({ page }) => {
	await open(page, '/?v=1&way=env&explore=coasts');
	await page.evaluate(() => document.fonts.ready);
	const grid = page.locator('.grid:has(article.card)').first();
	for (const [width, height, columns] of [[390,844,1], [1366,768,3], [1920,1080,4], [2560,1440,5], [3440,1300,6]] as const) {
		await page.setViewportSize({ width, height });
		await expect(grid).toBeVisible();
		expect(await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(columns);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		expect((await grid.boundingBox())!.width).toBe((await page.locator('.header-inner').boundingBox())!.width);
	}
	await page.getByRole('button', { name: 'Advanced filters' }).click();
	await expect(page.locator('.criteria')).toBeVisible();
	expect(await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(5);
	await page.setViewportSize({ width: 1366, height: 768 });
	expect(await page.locator('article.card, .card-actions').evaluateAll(cards =>
		cards.every(card => card.scrollWidth <= card.clientWidth + 1))).toBe(true);
});

test('product and lesson layouts grow on wide screens with aligned navigation', async ({ page }) => {
	for (const path of ['/products/opera-rtc-sentinel1', '/true-future', '/true-future/exit-ticket']) {
		await open(page, path);
		if (path.startsWith('/products')) await page.getByRole('checkbox', { name: /Use new layout/ }).check();
		const frame = page.locator('main .frame').first();
		let previous = 0;
		for (const [width, height] of [[1366,768], [2560,1440], [3440,1300]] as const) {
			await page.setViewportSize({ width, height });
			const box = (await frame.boundingBox())!;
			expect(box.width).toBeGreaterThan(Math.max(previous, width * 0.6));
			expect(box.x).toBe((await page.locator('.header-inner').boundingBox())!.x);
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
			previous = box.width;
		}
	}
});

test('compact comparison and independent shortlist', async ({ page }) => {
	await page.setViewportSize({width:1280,height:720});
	await open(page, '/shortlist?v=1&sl=' + ids);
	await page.getByText('Compare all', {exact:true}).click();
	const table = page.locator('table.compare');
	await expect(table).toBeVisible();
	
	await page.screenshot({path:'tmp/compare.png'});
	expect((await table.locator('tbody tr').first().boundingBox())!.y).toBeLessThan(480);
	await page.getByText('Show differences only').click();
	await expect(table.getByText('Assessment status')).toHaveCount(0);
	await page.getByText('Show differences only').click();
	await page.getByRole('button', {name:'Technical', exact:true}).click();
	await expect(table.getByText('Radiometric bit depth').locator('..')).not.toContainText('16-bit');
	await expect(table).toContainText('16-bit');
	await page.locator('.table-scroll').evaluate(e=>e.scrollTop=600);
	const header=await table.locator('thead th').last().boundingBox();
	expect(Math.abs(header!.y-(await page.locator('.table-scroll').boundingBox())!.y)).toBeLessThan(3);
	await page.setViewportSize({width:390,height:800});
	const scroll = page.locator('.table-scroll');
	await scroll.evaluate(e => e.scrollLeft = 320);
	expect(Math.abs((await table.locator('.corner').boundingBox())!.x - (await scroll.boundingBox())!.x)).toBeLessThan(3);
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	await page.getByText('Change products').click();
	await expect(page.locator('li.entry')).toHaveCount(3);
});

test('catalogue columns and product jump links', async ({page})=>{
	await page.setViewportSize({width:1440,height:900});
	await browse(page);
	const grid = page.locator('.grid:has(article.card)').first();
	await grid.scrollIntoViewIfNeeded();
	const positions = await grid.locator('article.card').evaluateAll(cards => cards.slice(0,3).map(card =>
		[...card.querySelectorAll('h3, p.secondary, dt, .card-actions')].map(el => el.getBoundingClientRect().top)));
	expect(positions[0]).toEqual(positions[1]);
	expect(positions[0]).toEqual(positions[2]);
	await grid.locator('article.card').first().evaluate(e=>window.scrollBy(0,e.getBoundingClientRect().top-75));
	await page.screenshot({path:'tmp/cards.png'});
	await open(page,'/products/landsat-c2-sr?v=1');
	await page.screenshot({path:'tmp/product.png'});
	await expect(page.getByText('UTM / Polar Stereographic')).toBeVisible();
	await page.getByText('Mission dates, orbits', {exact:false}).click();
	await expect(page.getByRole('heading',{name:/^Landsat 8/})).toBeVisible();
});

test('continuous comparison and open C-QAS examples', async ({ page }) => {
	for (const id of ['radarsat1-nrb', 'theos1-sr']) {
		await open(page, '/products/' + id + '?v=1');
		await expect(page.locator('#cqas .cq-banner')).toBeVisible();
		await expect(page.locator('#cqas .cq-banner')).toContainText('made up');
		await page.locator('summary').filter({hasText:'C-QAS quality checks and supporting evidence'}).click();
		await expect(page.locator('#cqas')).toBeHidden();
	}
	await open(page, '/shortlist?v=1&cmp=radarsat1-nrb,theos1-sr');
	const scroll = page.locator('.table-scroll');
	const sections = await scroll.locator('tbody[data-section]').evaluateAll(bodies => [...new Set(bodies.map(b=>b.getAttribute('data-section')))]);
	expect(sections).toEqual(['Essentials', 'Technical', 'Assessment', 'Quality', 'Checks', 'Sources']);
	await page.getByRole('button', {name:'Quality',exact:true}).click();
	await expect(scroll.locator('[data-section="Quality"]')).toBeInViewport();
	await expect(scroll.getByText(/Example data · PFS/)).toHaveCount(2);
	await expect(scroll.getByRole('link', {name:/See C-QAS quality checks/})).toHaveCount(2);
	await scroll.evaluate(el => el.scrollTop = el.scrollHeight);
	await expect(scroll.locator('[data-section="Sources"]')).toBeInViewport();
	await page.getByRole('button', {name:'Essentials',exact:true}).click();
	await expect(scroll.locator('tbody').first()).toBeInViewport();
});

test('card navigation, MIM link and return to themes', async ({page}) => {
	await browse(page);
	const card = page.locator('article.card').filter({hasText:'Landsat Collection 2 Surface Reflectance'}).first();
	await card.scrollIntoViewIfNeeded();
	await expect(card.locator('.card-actions .primary')).toBeVisible();
	expect(await card.locator('.card-actions .primary').evaluate(el => el.clientHeight)).toBeLessThan(38);
	await card.locator('.agency-mark').click();
	await expect(card.locator('.agency-mark')).toHaveAttribute('aria-pressed','true');
	await card.locator('.card-actions button').click();
	await expect(card.locator('.card-actions button')).toHaveAttribute('aria-pressed','true');
	await card.locator('.extent').click({force:true});
	await expect(page).toHaveURL(/products\/landsat-collection-2-surface-reflectance$/);
	await expect(page.getByRole('link',{name:/View MIM record/})).toHaveAttribute('href','https://ceos-capabilities.org/product/46');
	await page.locator('.brand-mark').click();
	await expect(page.getByRole('button',{name:/True Blue/})).toBeVisible();
	await expect(page.getByRole('button',{name:/True Green/})).toBeVisible();
	await expect(page).toHaveURL(/selected=landsat-collection-2-surface-reflectance/);
});
