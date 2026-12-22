import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { open, useTheme } from './helpers';
import { moved, screens, stepPath, type Step } from '../../src/lib/true-future/journey';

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
		await expect(lesson(page)).toHaveAttribute('data-step', 'pictures');
		await page.reload();
		await expect(page.locator('body[data-hydrated]')).toBeAttached();
		await lesson(page).getByRole('link', { name: /Discover/ }).click();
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
	await click(page, /What on Earth made this/, 'start');
	await click(page, /Go closer →/, 'closer');
	await page.reload();
	await expect(page.locator('body[data-hydrated]')).toBeAttached();
	await expect(page.getByRole('link', { name: /Shortlist.*\(1\)/ })).toBeVisible();
	await click(page, /All pictures/, 'pictures');
	await lesson(page).getByRole('link', { name: /Discover/ }).click();
	await expect(page).toHaveURL(canonical);
	await open(page, home + '/explain');
	await expect(page.getByRole('textbox')).toHaveCount(3);
	await expect(page).toHaveURL(home + '/explain');
	await expect(page.getByRole('link', { name: /Shortlist.*\(1\)/ })).toHaveAttribute('href', /revisit-days=required-5/);
	await expect(lesson(page)).toHaveAttribute('data-step', 'explain');
});

test('direct access to all steps, earlier addresses, unknown paths and teacher shortcuts', async ({ page, request }) => {
	for (const [name, screen] of Object.entries(screens)) {
		const res = await request.get(stepPath(name as Step));
		expect(res.status()).toBe(200);
		expect(await res.text(), name).toContain(screen.title.replaceAll('&', '&amp;'));
	}
	for (const [old, step] of [...Object.entries(moved), ['pictures', 'pictures'] as const]) {
		const res = await request.get(home + '/' + old + '?host=pilot', { maxRedirects: 0 });
		expect(res.status()).toBe(308);
		expect(res.headers().location).toBe(stepPath(step) + '?host=pilot');
	}
	await open(page, home + '/teachers');
	for (const [name, step] of [['^Guess', 'start'], ['^Spot', 'spot'], ['^Trust', 'trust'], ['^Explain', 'explain'], ['^Share', 'share'], ['Is this mountain moving', 'slope-site'], ['Pick a strange picture', 'pictures'], ['Ask anything →', 'ask']] as const) {
		await click(page, new RegExp(name), step);
		await page.goBack();
		await expect(lesson(page)).toHaveAttribute('data-step', 'teachers');
	}
	for (const slug of ['missing', 'constructor', 'explain/more']) {
		expect((await page.goto(home + '/' + slug))?.status()).toBe(404);
		await expect(page.getByRole('link', { name: 'Return to Explore' })).toBeVisible();
	}
});

test('explore: guess, go closer, find out what made it and keep a question', async ({ page }) => {
	await open(page, home);
	await click(page, /What on Earth made this/, 'start');
	await page.getByRole('button', { name: 'Something grows there' }).click();
	await expect(page.getByRole('button', { name: 'Something grows there' })).toHaveAttribute('aria-pressed', 'true');
	await click(page, /Go closer →/, 'closer');
	await page.getByRole('button', { name: 'Give me a clue' }).click();
	await expect(lesson(page)).toContainText('Hold one end of a pencil still');
	await click(page, /I think I know/, 'sprinkler');
	await expect(lesson(page)).toContainText('Irrigation engineer.');
	await click(page, /So now I’m wondering/, 'wonder');
	// Stopping is fine, and so is asking without keeping anything.
	await click(page, /Help me ask it/, 'ask');
	await expect(page.getByRole('textbox')).toHaveValue('');
	await page.goBack();
	const water = page.getByRole('button', { name: /Where does all the water come from/ });
	await water.click();
	await expect(water).toContainText('Keeping this one');
	await page.getByRole('textbox', { name: /Something else/ }).fill('Who owns them?');
	await expect(water).toContainText('Keep it');
	await expect(water).toHaveAttribute('aria-pressed', 'false');
	await click(page, /Help me ask it/, 'shape');
	await expect(page.locator('.asked')).toHaveText('Who owns them?');
	await page.reload();
	await expect(page.locator('.asked')).toHaveText('Who owns them?');
});

test('every picture opens a story that ends in its own questions', async ({ page }) => {
	await open(page, home);
	await expect(page.locator('.wall a')).toHaveCount(5);
	for (const [question, step] of [['What on Earth made this', 'start'], ['Could you count every piece', 'ice'], ['Did the forest come back', 'spot'], ['Can the ship get through', 'ship'], ['Is this mountain moving', 'slope-site'], ['Was it cut, or was it cloud', 'cloud'], ['How does a satellite make', 'satellite-basics']] as const) {
		await click(page, new RegExp(question), step);
		await page.goBack();
		await expect(lesson(page)).toHaveAttribute('data-step', 'pictures');
	}
	for (const step of ['wonder', 'wonder-ice', 'wonder-forest', 'wonder-ship', 'wonder-mountain']) {
		await open(page, home + '/' + step);
		await expect(page.locator('.wonder li button')).toHaveCount(3);
		await click(page, /Show me another picture/, 'pictures');
	}
});

test('ice: commit to a guess before the answer', async ({ page }) => {
	await open(page, home + '/ice');
	await click(page, /What if it breaks/, 'floes');
	await expect(lesson(page)).not.toContainText('Still 25%');
	await page.getByRole('button', { name: 'Yes, more' }).click();
	await expect(lesson(page)).toHaveAttribute('data-step', 'ice-cover');
	await expect(page.locator('h1')).toHaveText('Still 25%.');
	await expect(lesson(page)).toContainText('You said more. It looks that way. One piece or four');
	await click(page, /What else is bugging me/, 'wonder-ice');
});

test('ask anything: a borrowed question arrives shaped, and any other is built from three answers', async ({ page }) => {
	await open(page, home + '/ask');
	await page.getByRole('button', { name: /Help me shape it/ }).click();
	await expect(lesson(page)).toContainText('Type a question first.');
	await click(page, /Show me some examples/, 'examples');
	await click(page, /Is our beach disappearing/, 'ask');
	const asked = page.getByRole('textbox', { name: 'What do you want to know?' });
	await expect(asked).toHaveValue('Is our beach disappearing?');
	await asked.press('Enter');
	await expect(page.locator('h1')).toHaveText('How has the water’s edge changed at Keta since 2000?');
	await expect(page.locator('h1 .run')).toHaveText(['the water’s edge', 'Keta', 'since 2000']);
	await page.getByRole('button', { name: 'Change the words' }).click();
	await page.getByRole('textbox', { name: /in your own words/ }).fill('How far has the sea moved at Keta since 2000?');
	await page.getByRole('button', { name: 'Done' }).click();
	await expect(page.locator('h1 .run')).toHaveText(['Keta', 'since 2000']);
	await click(page, /Find out →/, 'find-out');
	await expect(lesson(page)).toContainText('How far has the sea moved at Keta since 2000?');
	await expect(lesson(page)).toContainText('The tide moves the water’s edge too.');
	const site = page.getByRole('link', { name: /Open Timelapse/ });
	await expect(site).toHaveAttribute('href', 'https://earthengine.google.com/timelapse/');
	await expect(site).toHaveAttribute('target', '_blank');
	await page.getByRole('button', { name: 'Get three starter questions' }).click();
	await expect(page.locator('.ways ol li')).toHaveCount(3);

	// A question of the student's own starts empty, and says what's missing.
	await open(page, home + '/ask');
	await asked.fill('Why are there so many dead trees by the motorway?');
	await page.getByRole('button', { name: /Help me shape it/ }).click();
	await expect(page.getByLabel('Where?')).toHaveValue('');
	await page.getByLabel(/see or measure/).fill('Dead trees');
	await page.getByRole('link', { name: 'Find out →' }).click();
	await expect(lesson(page)).toHaveAttribute('data-step', 'shape');
	await expect(page.getByLabel('Where?')).toBeFocused();
	await page.getByLabel('Where?').fill('Ashby, UK');
	await page.getByLabel('Compared with when?').fill('2015');
	await expect(page.locator('h1')).toHaveText('How have dead trees changed in Ashby since 2015?');
	await click(page, /Find out →/, 'find-out');
	await expect(lesson(page)).toContainText('Find Ashby on Google Earth Timelapse.');
	const pending = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Print a record sheet' }).click();
	const text = (await readFile(await (await pending).path())).toString('latin1');
	expect(text).toMatch(/^%PDF-1\.4/);
	expect(text).toContain('/Count 1');
	await click(page, /Put it on a poster/, 'share');
	await expect(page.getByLabel('Headline')).toHaveValue('Why are there so many dead trees by the motorway?');
});

test('the finished example: compare two years, count and share it', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, home + '/examples');
	await click(page, /Open it/, 'compare');
	const line = page.getByRole('slider', { name: /between 1975 and 2023/ });
	await line.focus();
	const before = (await page.locator('.line').boundingBox())!;
	await page.keyboard.press('ArrowLeft');
	expect((await page.locator('.line').boundingBox())!.x).toBeLessThan(before.x);
	await click(page, /Count the circles/, 'count');
	await expect(page.locator('h1')).toHaveText('3 round fields in 1975. More than 70 in 2023.');
	// Its earlier steps are ticked, but only the student's own question links back through them.
	await expect(page.getByRole('navigation', { name: 'Steps in this story' }).getByRole('link')).toHaveCount(2);
	await click(page, /Share what I found/, 'share');
	await expect(page.getByLabel('Headline')).toHaveValue('Were they always here?');
	await expect(page.getByLabel('What I found')).toHaveValue(/from 3 to more than 70/);
	// On a phone the pictures split top and bottom, and the line follows a finger.
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, home + '/compare');
	const knob = (await page.locator('.knob').boundingBox())!;
	await page.mouse.move(knob.x + 24, knob.y + 24);
	await page.mouse.down();
	await page.mouse.move(knob.x + 24, knob.y + 124, { steps: 4 });
	await page.mouse.up();
	expect(Math.abs((await page.locator('.knob').boundingBox())!.y - knob.y - 100)).toBeLessThan(8);
});

test('a phone shows one place at a time, and the rest on a tap', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, home);
	const teachers = lesson(page).getByRole('link', { name: 'For teachers' });
	await expect(teachers).toBeHidden();
	await lesson(page).getByRole('button', { name: 'Explore' }).click();
	await teachers.click();
	await expect(lesson(page)).toHaveAttribute('data-step', 'teachers');
	await expect(lesson(page).getByRole('link', { name: 'Ask anything', exact: true })).toBeHidden();
});

test('spot: move the line by key and pointer, and measure any place', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, home + '/spot');
	const line = page.getByRole('slider', { name: /Move the line/ });
	const at = async () => (await page.locator('.line').boundingBox())!.x;
	const start = await at();
	await line.focus();
	await page.keyboard.press('ArrowRight');
	expect(await at()).toBeGreaterThan(start);
	const knob = (await page.locator('.knob').boundingBox())!;
	await page.mouse.move(knob.x + knob.width / 2, knob.y + knob.height / 2);
	await page.mouse.down();
	await page.mouse.move(400, knob.y + 20, { steps: 4 });
	await page.mouse.up();
	expect(Math.abs((await at()) - 400)).toBeLessThan(6);
	await expect(page.locator('.found')).toContainText('Much greener than it was.');
	await expect(page.locator('.swatches')).toHaveText(/2010\s*26\s*2026\s*79/);
	// A tap moves the one circle. This one lands inside the same regrown block.
	const middle = async () => { const ring = (await page.locator('.ring').boundingBox())!; return { x: ring.x + ring.width / 2, y: ring.y + ring.height / 2 }; };
	const first = await middle();
	await page.mouse.click(first.x + 30, first.y);
	expect(Math.abs((await middle()).x - first.x - 30)).toBeLessThan(2);
	await expect(page.locator('.found')).toContainText('Much greener than it was.');
	// The keyboard has no position, so it takes a suggested place.
	const surface = page.getByRole('button', { name: 'Move the circle' });
	await surface.press('Enter');
	await expect(page.locator('.swatches')).toHaveText(/2010\s*26\s*2026\s*79/);
	await surface.press('Enter');
	await expect(page.locator('.found')).toContainText('Hardly changed.');
	await surface.press('Enter');
	await expect(page.locator('.found')).toContainText('That’s water.');
	await expect(page.locator('.ring')).toHaveCount(1);
});

test('trust: vote first, then see the answer and the product behind it', async ({ page }) => {
	await open(page, home + '/trust');
	await expect(lesson(page)).not.toContainText('The rest was haze');
	await page.getByRole('button', { name: '9 Dec 2025' }).click();
	await expect(page.getByRole('img', { name: /Palaw on 9 December 2025, before correction/ })).toBeAttached();
	await page.getByRole('button', { name: 'All of it' }).click();
	await expect(page.locator('h1')).toHaveText('Half.');
	await expect(lesson(page)).toContainText('You said all of it.');
	await page.reload();
	await expect(page.locator('h1')).toHaveText('Half.');
	await page.getByRole('link', { name: 'Sentinel-2 Level-2A' }).click();
	await expect(page).toHaveURL(/products\/sentinel-2-level-2a/);
	await expect(page.locator('h1')).toHaveText('Sentinel-2 Level-2A');
});

test('explain: replies look for missing pieces, and the words reach the poster', async ({ page }) => {
	await open(page, home + '/explain');
	const say = (name: RegExp) => page.getByRole('textbox', { name });
	await say(/I noticed/).fill('patch A went from tan to dark green');
	await expect(page.locator('.reply')).toContainText('Add both years');
	await say(/I noticed/).fill('patch A went from tan in 2010 to dark green in 2026');
	await expect(page.locator('.reply')).toContainText('Clear.');
	await page.getByRole('button', { name: 'I can see it' }).click();
	await say(/I think/).fill('mangroves grew back');
	await expect(page.locator('.reply').nth(1)).toContainText('Add “because”');
	await page.getByRole('slider', { name: /How sure are you/ }).press('End');
	await expect(page.locator('output')).toHaveText('Almost certain');
	await click(page, /Make my poster/, 'share');
	await expect(page.getByLabel('What I found')).toHaveValue('Greenness here went from 26 to 79 out of 100.');
	await expect(page.getByLabel('I think')).toHaveValue('mangroves grew back');
	await page.getByLabel('Headline').fill('The forest came back');
	await click(page, /Ask a space agency leader/, 'bergen');
	await page.getByRole('button', { name: 'Who decides…' }).click();
	await page.keyboard.type('what gets watched?');
	await click(page, /Put it on my poster/, 'share');
	const poster = page.getByRole('group', { name: /Your poster/ });
	await expect(poster).toContainText('Who decides what gets watched?');
	await expect(page.getByLabel('Headline')).toHaveValue('The forest came back');
	await page.getByLabel('Printed words').selectOption('es');
	await expect(poster).toContainText('Creo que');
	for (const [size, name, magic] of [['print', 'true-future-poster.pdf', '%PDF'], ['phone', 'true-future-poster.jpg', '\xff\xd8']] as const) {
		await page.getByLabel('Size').selectOption(size);
		const pending = page.waitForEvent('download');
		await page.getByRole('button', { name: 'Save my poster' }).click();
		const file = await pending;
		expect(file.suggestedFilename()).toBe(name);
		const bytes = await readFile(await file.path());
		expect(bytes.subarray(0, magic.length).toString('latin1')).toBe(magic);
		expect(bytes.length).toBeGreaterThan(100_000);
		await expect(page.getByText('Poster saved.')).toBeVisible();
	}
});

test('a student’s own picture goes on the poster and nowhere else', async ({ page }) => {
	const requests: string[] = [];
	page.on('request', (req) => req.method() !== 'GET' && requests.push(req.url()));
	await open(page, home + '/ask');
	await page.getByRole('textbox').fill('Is our beach smaller?');
	await open(page, home + '/share');
	await expect(lesson(page)).toContainText('Draw or stick your picture here');
	await page.locator('input[type=file]').setInputFiles('static/true-future/gamanjunni-top.jpg');
	await expect.poll(() => page.locator('.own img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
	const pending = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Save my poster' }).click();
	expect((await readFile(await (await pending).path())).length).toBeGreaterThan(100_000);
	await page.locator('input[type=file]').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('not a picture') });
	await expect(page.getByText('That picture couldn’t be opened.')).toBeVisible();
	expect(requests).toEqual([]);
	await page.getByRole('button', { name: 'Clear my work' }).click();
	await page.getByRole('button', { name: 'Yes, clear it' }).click();
	await expect(page.locator('.own img')).toHaveCount(0);
});

test('typed work survives reload, stays private and clears only on confirmation', async ({ page }) => {
	const secret = 'PRIVATE_SENTENCE_7391';
	const requests: string[] = [];
	page.on('request', req => requests.push(req.url(), req.postData() ?? '', JSON.stringify(req.headers())));
	await open(page, home + '/explain');
	await expect(page.getByRole('button', { name: 'Clear my work' })).toHaveCount(0);
	await page.evaluate(() => sessionStorage.setItem('unrelated', 'keep'));
	for (let i = 0; i < 3; ++i) await page.getByRole('textbox').nth(i).fill(secret + i + '\n<b>text</b>');
	await click(page, /Make my poster/, 'share');
	await page.getByLabel('First name').fill(secret + 'name');
	await click(page, /← Explain/, 'explain');
	await page.reload();
	await expect(page.getByRole('textbox').nth(2)).toHaveValue(secret + '2\n<b>text</b>');
	expect(page.url()).not.toContain(secret);
	const pending = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Save my words' }).click();
	const text = await readFile(await (await pending).path(), 'utf8');
	expect(text).toContain(secret + '1');
	expect(text).not.toContain('unrelated');
	expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(secret);
	expect(await page.evaluate(() => Object.keys(sessionStorage).filter(k => sessionStorage[k].includes('PRIVATE_SENTENCE')))).toEqual(['true-future.answers.v1']);
	await page.getByRole('button', { name: 'Clear my work' }).click();
	await page.getByRole('button', { name: 'Keep it' }).click();
	await expect(page.getByRole('textbox').first()).toHaveValue(secret + '0\n<b>text</b>');
	await page.getByRole('button', { name: 'Clear my work' }).click();
	await page.getByRole('button', { name: 'Yes, clear it' }).click();
	await expect(page.getByRole('textbox').first()).toHaveValue('');
	await page.reload();
	await expect(page.getByRole('textbox').first()).toHaveValue('');
	expect(await page.evaluate(() => sessionStorage.getItem('unrelated'))).toBe('keep');
	expect(requests.join(' ')).not.toContain(secret);
});

test('two real pictures reply to the choice made', async ({ page }) => {
	for (const [step, wrong, said, right, verdict] of [
		['ship', 'A', 'A is packed with broken ice.', 'C', 'Open water at C.'],
		['cloud', 'C', 'C is bare ground beside a road.', 'B', 'B is cloud.']
	] as const) {
		await open(page, home);
		await click(page, step === 'ship' ? /Can the ship get through/ : /Was it cut, or was it cloud/, step);
		await expect(lesson(page)).not.toContainText(verdict);
		await page.getByRole('button', { name: 'Place ' + wrong }).click();
		await expect(page.locator('h1')).toHaveText(verdict);
		await expect(lesson(page)).toContainText(`You chose ${wrong}. ${said}`);
		await page.getByRole('button', { name: 'Choose again' }).click();
		await page.getByRole('button', { name: 'Place ' + right }).press('Enter');
		await expect(lesson(page)).toContainText('Good call.');
		await click(page, step === 'ship' ? /So now I’m wondering/ : /Show me another picture/, step === 'ship' ? 'wonder-ship' : 'pictures');
	}
});

test('the lesson pack is a two-page PDF', async ({ page }) => {
	await open(page, home + '/teachers');
	const pending = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Get the printed pack' }).click();
	const text = (await readFile(await (await pending).path())).toString('latin1');
	expect(text).toMatch(/^%PDF-1\.4/);
	expect(text).toContain('/Count 2');
});

test('a Claude Artifact host saves files through its own service', async ({ page }) => {
	await page.addInitScript(() => {
		const saved: string[] = [];
		Object.assign(window, { saved, claude: { use: async (name: string) => (name === 'downloads' ? { save: async (file: { filename: string; data: Blob }) => saved.push(file.filename + ' ' + file.data.type) } : null) } });
	});
	await open(page, home + '/share');
	await page.getByRole('button', { name: 'Save my poster' }).click();
	await expect(page.getByText('Poster saved.')).toBeVisible();
	expect(await page.evaluate(() => (window as unknown as { saved: string[] }).saved)).toEqual(['true-future-poster.pdf application/pdf']);
});

test('all three jobs have separate decisions, evidence, checks and exits', async ({ page }) => {
	await open(page, home);
	for (const [name, task, answer, title] of [
		['Where is the sea getting closer', 'beach', 'shoreline', 'Start at beach A.'],
		['Is this mountain moving', 'readings', 'slope-graph', 'Visit slope B first.'],
		['Which label needs a second look', 'habitat', 'field-check', 'Recheck plot B.']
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
		await expect(page.locator('blockquote')).toHaveText('You decided' + name);
		await page.goBack();
		await expect(page.getByRole('textbox')).toHaveValue(name);
		await page.goForward();
		if (task === 'readings') await click(page, /So now I’m wondering/, 'wonder-mountain');
		await click(page, /Show me another picture/, 'pictures');
	}
	await click(page, /^Road to Bergen$/, 'bergen');
	await click(page, /Keep exploring/, 'resources');
	await lesson(page).locator('.pill').click();
	await expect(lesson(page)).toHaveAttribute('data-step', 'sources');
	await click(page, /All pictures/, 'pictures');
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
	await open(page, home + '/explain');
	await page.getByRole('textbox').first().fill('Remember me');
	await click(page, /Make my poster/, 'share');
	await click(page, /← Explain/, 'explain');
	await expect(page.getByRole('textbox').first()).toHaveValue('Remember me');
	await expect(lesson(page)).toContainText('Storage is unavailable');
});

const main = {
	explore: ['', '/start', '/closer', '/sprinkler', '/wonder', '/floes', '/ice-cover', '/wonder-ice'],
	ask: ['/ask', '/examples', '/shape', '/find-out', '/compare', '/count', '/share'],
	carried: ['/spot', '/trust', '/explain', '/ship', '/cloud', '/bergen', '/teachers', '/sources']
};
for (const width of [320, 820, 1440]) for (const [part, steps] of Object.entries(main)) {
	test(`${part} screens fit, keep their places in view and pass accessibility checks at ${width}`, async ({ page }) => {
		test.slow();
		await page.setViewportSize({ width, height: 900 });
		if (width === 820) await useTheme(page, 'dark');
		for (const step of steps) {
			await open(page, home + step);
			expect(await page.evaluate(() => document.documentElement.scrollWidth), step).toBe(width);
			// The place each picture is about stays inside the picture at every size.
			for (const mark of await page.locator('.picture .ring, .picture .spot').all()) {
				expect(await mark.evaluate(el => {
					const mark = el.getBoundingClientRect(), box = el.closest('.picture')!.getBoundingClientRect();
					const x = mark.x + mark.width / 2, y = mark.y + mark.height / 2;
					return x > box.left && x < box.right && y > box.top && y < box.bottom;
				}), step).toBe(true);
			}
			const audit = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
			expect.soft(audit.violations.map(v => [v.id, v.nodes[0]?.target]), step).toEqual([]);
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
	await click(page, /Plot/, 'readings');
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
