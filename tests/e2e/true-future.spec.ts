import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { open, useTheme } from './helpers';
import { screens } from '../../src/lib/true-future/journey';

const home = '/true-future';
const environment = '/?v=1&way=env&explore=themes';
const lesson = (page: Page) => page.locator('.tf');
const click = async (page: Page, name: RegExp, destination: string) => {
	await lesson(page).getByRole('link', { name }).click();
	await expect(lesson(page)).toHaveAttribute('data-step', destination);
};

test('only the initial environment screen offers the lesson, including keyboard entry and return', async ({ page }) => {
	const entry = page.getByRole('link', { name: /True Future.*Students and teachers/i });
	for (const url of ['/', environment]) {
		await open(page, url);
		await expect(entry).toHaveCount(1);
		await expect(page.locator('.answer')).toHaveCount(2);
		await page.locator('.answer').last().focus();
		await page.keyboard.press('Tab');
		await expect(entry).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(lesson(page)).toHaveAttribute('data-step', 'start');
		await page.reload();
		await expect(page.locator('body[data-hydrated]')).toBeAttached();
		await lesson(page).getByRole('link', { name: /Back to Discover/ }).click();
		await expect(page).toHaveURL(url === environment ? '/explore' : url);
	}
	for (const query of ['way=env&explore=blue', 'way=env&explore=green', 'way=env&explore=forest', 'way=task', 'way=measure', 'way=env&guide=env']) {
		await open(page, '/?v=1&' + query);
		await expect(entry).toHaveCount(0);
	}
	await open(page, '/products/landsat-c2-sr?v=1');
	await expect(entry).toHaveCount(0);
});

test('deep links use paths only and retain the Explorer query and shortlist', async ({ page }) => {
	const original = environment + '&fam=sr&rev=req%3A5&sl=landsat-c2-sr&host=pilot';
	await open(page, original);
	const canonical = page.url();
	await page.locator('.true-future-entry').click();
	await click(page, /^Change$/, 'river');
	await page.reload();
	await expect(page.locator('body[data-hydrated]')).toBeAttached();
	await expect(page.getByRole('link', { name: /Shortlist.*\(1\)/ })).toBeVisible();
	await lesson(page).getByRole('link', { name: /Discover/ }).click();
	await expect(page).toHaveURL(canonical);
	await open(page, home + '/report');
	await expect(page.getByRole('textbox')).toHaveCount(3);
	await expect(page).toHaveURL(home + '/report');
	await expect(page.getByRole('link', { name: /Shortlist.*\(1\)/ })).toHaveAttribute('href', /revisit-days=required-5/);
	await expect(lesson(page)).toHaveAttribute('data-step', 'report');
});

test('direct access to all steps, unknown paths, and teacher shortcuts', async ({ page, request }) => {
	for (const [name, screen] of Object.entries(screens)) {
		const res = await request.get(name === 'start' ? home : home + '/' + name);
		expect(res.status()).toBe(200);
		expect(await res.text()).toContain(screen.title);
	}
	await open(page, home + '/teachers');
	for (const [name, step] of [['Start together', 'satellite-basics'], ['Test an idea', 'ice'], ['Write and compare', 'river'], ['Apply the skill', 'careers'], ['Open the exit ticket', 'exit-ticket']] as const) {
		await click(page, new RegExp(name), step);
		await page.goBack();
		await expect(lesson(page)).toHaveAttribute('data-step', 'teachers');
	}
	for (const slug of ['missing', 'constructor', 'report/more']) {
		expect((await page.goto(home + '/' + slug))?.status()).toBe(404);
		await expect(page.getByRole('link', { name: 'Return to Start' })).toBeVisible();
	}
});

test('guided investigation, optional pencil and mandatory ice prediction', async ({ page }) => {
	await open(page, home);
	await click(page, /Start with satellite basics/, 'satellite-basics');
	await click(page, /Investigate the fields/, 'fields');
	await click(page, /I have a prediction/, 'irrigation');
	await page.goBack();
	await click(page, /Try the pencil model/, 'pencil');
	await click(page, /See how it works/, 'irrigation');
	await click(page, /Try the ice puzzle/, 'ice');
	await click(page, /Try the ice model/, 'floes');
	await expect(lesson(page)).not.toContainText('Together they still cover');
	await click(page, /Check the result/, 'ice-cover');
	await expect(lesson(page)).toContainText('Together they still cover 25%');
	await click(page, /Investigate a river/, 'river');
});

test('river clues, retries, markers and browser history', async ({ page }) => {
	await open(page, home + '/river');
	await click(page, /closer view from the same day/, 'date-clue');
	await expect(lesson(page).locator('.progress')).toHaveCount(0);
	await click(page, /Choose again/, 'river');
	await click(page, /same place in February 2010/, 'match');
	await click(page, /Look for change/, 'patches');
	await click(page, /Patch B, 2026/, 'colour-clue');
	await click(page, /Choose a patch again/, 'patches');
	await click(page, /To the right/, 'colour-clue');
	await page.goBack();
	await page.goForward();
	await click(page, /Choose a patch again/, 'patches');
	await page.getByRole('link', { name: 'Patch A, 2010' }).press('Enter');
	await expect(lesson(page)).toHaveAttribute('data-step', 'evidence');
	await page.goBack();
	await click(page, /Between the two river channels/, 'evidence');
	await click(page, /Write your report/, 'report');
});

test('blank work is allowed, typed work survives comparison and reload, stays private and clears only on confirmation', async ({ page }) => {
	const secret = 'PRIVATE_SENTENCE_7391';
	const requests: string[] = [];
	page.on('request', req => requests.push(req.url(), req.postData() ?? '', JSON.stringify(req.headers())));
	await open(page, home + '/report');
	await click(page, /Compare with an example/, 'example');
	await click(page, /Your report/, 'report');
	await page.evaluate(() => sessionStorage.setItem('unrelated', 'keep'));
	for (let i = 0; i < 3; ++i) await page.getByRole('textbox').nth(i).fill(secret + i + '\n<b>text</b>');
	await click(page, /Compare with an example/, 'example');
	await click(page, /Your report/, 'report');
	await page.reload();
	await expect(page.getByRole('textbox').nth(2)).toHaveValue(secret + '2\n<b>text</b>');
	expect(page.url()).not.toContain(secret);
	await click(page, /^Go further$/, 'exit-ticket');
	await page.getByRole('textbox').first().fill('Another observation');
	const pending = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Download answers' }).click();
	const text = await readFile(await (await pending).path(), 'utf8');
	expect(text).toContain(secret + '1');
	expect(text).toContain('Another observation');
	expect(text).not.toContain('unrelated');
	expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(secret);
	expect(await page.evaluate(() => Object.keys(sessionStorage).filter(k => sessionStorage[k].includes('PRIVATE_SENTENCE')))).toEqual(['true-future.answers.v1']);
	page.once('dialog', d => d.dismiss());
	await page.getByRole('button', { name: 'Clear answers' }).click();
	await expect(page.getByRole('textbox').first()).toHaveValue('Another observation');
	page.once('dialog', d => d.accept());
	await page.getByRole('button', { name: 'Clear answers' }).click();
	await expect(page.getByRole('textbox').first()).toHaveValue('');
	await open(page, home + '/report');
	await expect(page.getByRole('textbox').first()).toHaveValue('');
	expect(await page.evaluate(() => sessionStorage.getItem('unrelated'))).toBe('keep');
	expect(requests.join(' ')).not.toContain(secret);
});

test('all three jobs have separate decisions, evidence, checks and exits', async ({ page }) => {
	await open(page, home + '/careers');
	for (const [name, task, answer, title] of [
		['Coastal planner', 'beach', 'shoreline', 'Start at beach A.'],
		['Geologist', 'readings', 'slope-graph', 'Visit slope B first.'],
		['Ecologist', 'habitat', 'field-check', 'Recheck plot B.']
	] as const) {
		await click(page, new RegExp(name), task === 'readings' ? 'slope-site' : task);
		if (task === 'readings') {
			await click(page, /See how radar works/, 'radar');
			await click(page, /Compare the slopes/, 'readings');
			await expect(page.locator('tbody tr').last().getByRole('cell')).toHaveText(['0', '2', '4', '6']);
		}
		await expect(page.getByRole('textbox')).toHaveValue('');
		await page.getByRole('textbox').fill(name);
		await click(page, /Check your decision/, answer);
		await expect(page.locator('h1')).toHaveText(title);
		await expect(page.getByRole('link', { name: /Finish this job/ })).toHaveAttribute('href', home + '/exit-ticket');
		await page.goBack();
		await expect(page.getByRole('textbox')).toHaveValue(name);
		await page.goForward();
		await click(page, /Choose another job/, 'careers');
	}
	await click(page, /Go to exit ticket/, 'exit-ticket');
	await click(page, /Explore more/, 'resources');
	await click(page, /Sources & credits/, 'sources');
	await click(page, /Return to Start/, 'start');
});

test('small diagrams can be enlarged and closed from the keyboard', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 760 });
	await open(page, home + '/beach');
	await page.getByRole('button', { name: /Enlarge diagram/ }).press('Enter');
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toBeHidden();
});

test('blocked storage uses memory during navigation', async ({ page }) => {
	await page.addInitScript(() => Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('unavailable'); } }));
	await open(page, home + '/report');
	await page.getByRole('textbox').first().fill('Remember me');
	await click(page, /Compare with an example/, 'example');
	await click(page, /Your report/, 'report');
	await expect(page.getByRole('textbox').first()).toHaveValue('Remember me');
	await expect(lesson(page)).toContainText('Storage unavailable');
});

for (const width of [320, 820, 1440]) {
	test('registered patches and accessible choices at ' + width, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		if (width === 820) await useTheme(page, 'dark');
		await open(page, home + '/patches');
		const maps = page.locator('.map');
		await expect(maps).toHaveCount(2);
		for (const map of await maps.all()) {
			const points = await map.evaluate(el => {
				const svg = el.querySelector('svg')!;
				return [...el.querySelectorAll('a')].map((a, i) => {
					const rect = a.getBoundingClientRect();
					const point = new DOMPoint(i ? 518 : 400, 348).matrixTransform(svg.getScreenCTM()!);
					return document.elementFromPoint(point.x, point.y) === a && Math.abs(rect.x + rect.width / 2 - point.x) < 1;
				});
			});
			expect(points).toEqual([true, true]);
		}
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		const audit = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
		expect(audit.violations.map(v => [v.id, v.nodes[0]?.target])).toEqual([]);
		await open(page, home + '/report');
		const dates = page.locator('.date-label');
		await expect(dates).toHaveCount(2);
		for (const date of await dates.all()) {
			expect(await date.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
		}
	});
}

test('trace signals, mix visible bands and compare radar visits', async ({ page }) => {
	await open(page, home + '/satellite-basics');
	const button = (name: string) => lesson(page).getByRole('button', { name, exact: true });
	await button('Explore the Sentinel-2 sensor').press('Enter');
	await expect(lesson(page).getByRole('button', { name: /A sensor measures/ })).toHaveAttribute('aria-pressed', 'true');
	const pixel = page.locator('.pixels i').first();
	await expect(pixel).toHaveCSS('background-color', 'rgb(53, 138, 150)');
	await button('Red').click();
	await expect(pixel).toHaveCSS('background-color', 'rgb(0, 138, 150)');
	await expect(lesson(page).getByRole('button', { name: /Computers build/ })).toHaveAttribute('aria-pressed', 'true');
	await button('Red').press('Space');
	await expect(pixel).toHaveCSS('background-color', 'rgb(53, 138, 150)');
	await open(page, home + '/radar');
	await button('Trace the echo from the rock').click();
	await expect(button('Trace the echo from the rock')).toHaveAttribute('aria-pressed', 'true');
	await button('Visit 2').click();
	await expect(page.getByRole('img', { name: /same rock on visit 2/ })).toBeVisible();
	await button('Visit 1').press('Enter');
	await expect(page.getByRole('img', { name: /same rock on visit 1/ })).toBeVisible();
});

test('select readings, inspect both series and reset a practice plot', async ({ page }) => {
	await open(page, home + '/readings');
	const lines = page.locator('.plot line');
	await expect(lines).toHaveCount(0);
	for (const point of await page.locator('tbody button[aria-pressed=false]').all().then(items => items.reverse())) {
		await point.press('Enter');
	}
	await expect(lines).toHaveCount(6);
	await expect(page.getByText(/All readings plotted/)).toBeVisible();
	await page.getByRole('button', { name: 'Inspect visit 2' }).click();
	await expect(page.locator('output')).toHaveText('Visit 2 · Slope A 1 mm · Slope B 2 mm');
	await click(page, /Check your decision/, 'slope-graph');
	await page.getByRole('button', { name: 'Inspect visit 4' }).press('Enter');
	await expect(page.locator('output')).toHaveText('Visit 4 · Slope A 0 mm · Slope B 6 mm');
	await click(page, /Slope readings/, 'readings');
	await expect(lines).toHaveCount(6);
	await page.getByRole('button', { name: 'Reset plot' }).click();
	await expect(lines).toHaveCount(0);
	await expect(page.locator('tbody button[aria-pressed=true]')).toHaveCount(2);
});

test('zoom retains the pixel count and the shoreline views switch together', async ({ page }) => {
	await open(page, home + '/ice');
	const zoom = page.getByRole('slider', { name: 'Pixel zoom' });
	await zoom.press('End');
	await expect(zoom).toHaveValue('4');
	await expect(page.locator('.sample i')).toHaveCount(16);
	await open(page, home + '/beach');
	await expect(page.locator('.beach p')).toHaveText('Earlier · Beach A 60 m · Beach B 50 m');
	await page.getByRole('button', { name: 'Later' }).click();
	await expect(page.locator('.beach p')).toHaveText('Later · Beach A 40 m · Beach B 50 m');
});

for (const width of [320, 1440]) {
	test('interactive figures fit and pass accessibility checks at ' + width, async ({ page }) => {
		await page.setViewportSize({ width, height: 850 });
		if (width === 320) await useTheme(page, 'dark');
		for (const step of ['satellite-basics', 'ice', 'radar', 'beach', 'readings', 'slope-graph']) {
			await open(page, home + '/' + step);
			expect(await page.evaluate(() => document.documentElement.scrollWidth), step).toBe(width);
			const audit = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
			expect.soft(audit.violations.map(v => [v.id, v.nodes[0]?.target]), step).toEqual([]);
		}
	});
}
