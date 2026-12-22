import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { moved, screens, trails, type Screen } from '../../src/lib/true-future/journey';
import { advice, compose, examples, mark, words } from '../../src/lib/true-future/question';
import { behind, gallery, puzzles, wonders } from '../../src/lib/true-future/stories';
import { describe as say, loadGrid, measure, patchA } from '../../src/lib/true-future/palaw';
import { pdf } from '../../src/lib/true-future/pdf';
import { reply } from '../../src/lib/true-future/replies';

describe('True Future journey', () => {
	it('links only to screens that exist', () => {
		for (const screen of Object.values(screens) as Screen[]) {
			for (const link of [screen.back, screen.next]) if (link) expect(screens).toHaveProperty([link[0]]);
		}
		for (const step of [...Object.values(trails).flat(), ...Object.values(moved)]) expect(screens).toHaveProperty([step]);
		for (const old of Object.keys(moved)) expect(screens).not.toHaveProperty([old]);
	});
});

describe('shaping any question', () => {
	it.each([
		['the water’s edge', 'Keta, Ghana', 'since 2000', 'How has the water’s edge changed at Keta since 2000?'],
		['round fields', 'this part of Kansas', '1975 and 2023', 'How have round fields changed in this part of Kansas between 1975 and 2023?'],
		['The number of circles', 'In Kansas', '1975', 'How has the number of circles changed in Kansas since 1975?'],
		['the temperature', 'my street', 'the park at 3 pm', 'How does the temperature in my street compare with the park at 3 pm?'],
		['trees', 'our school', 'last summer.', 'How have trees changed at our school compared with last summer?'],
		['the grass', 'here', '10 years ago', 'How has the grass changed here compared with 10 years ago?'],
		['Lake Chad', 'Chad', 'since 1973', 'How has Lake Chad changed in Chad since 1973?'],
		['people', 'town', 'other towns', 'How do people in town compare with other towns?']
	])('%s, %s, %s', (see, where, when, sentence) => expect(words(compose({ see, where, when }))).toBe(sentence));
	it('builds up with gaps', () => {
		const runs = compose({ see: 'ice', where: '', when: '' });
		expect(words(runs)).toBe('How has ice changed somewhere since when?');
		expect(runs.filter(({ gap }) => gap).map(({ part }) => part)).toEqual(['where', 'when']);
	});
	it('marks the answers inside a reworded question without changing it', () => {
		for (const { final, ...parts } of examples) expect(words(mark(final, parts))).toBe(final);
		expect(mark(examples[1]!.final, examples[1]!).filter(({ part }) => part).map(({ text }) => text)).toEqual(['the water’s edge', 'Keta', 'since 2000']);
	});
	it('warns about what might fool them, whatever the question', () => {
		expect(advice('Is our beach disappearing?', 'Keta, Ghana').space.how).toMatch(/^Find Keta on Google Earth Timelapse/);
		expect(advice('Why is my street so hot?', 'my street').space.how).toMatch(/^Find your street/);
		expect(advice('Does it always rain on sports day?', '').site.name).toBe('Open Worldview');
		for (const question of ['', 'Are there aliens?', 'Who invented maths?', 'Why is the grass dying?', 'Will it snow?']) {
			const help = advice(question, '');
			for (const way of [help.space, help.measure, help.person]) expect(way.how + way.fool).not.toMatch(/[{}]|undefined/);
		}
	});
});

describe('stories', () => {
	it('opens screens that exist and uses pictures that exist', () => {
		for (const { step, src } of gallery) {
			expect(screens).toHaveProperty([step]);
			expect(existsSync('static/true-future/' + src), src).toBe(true);
		}
		for (const [step] of puzzles) expect(screens).toHaveProperty([step]);
		for (const { src, small } of Object.values(wonders)) for (const file of [src, small]) expect(existsSync('static/true-future/' + file), file).toBe(true);
	});
	it('keeps a story’s picture behind a question that came from it', () => {
		expect(behind('Were they always here?').credit).toMatch(/^Kansas/);
		expect(behind('How thick is it?').credit).toMatch(/^Greenland Sea/);
		expect(behind('Is our beach disappearing?').credit).toMatch(/^Keta/);
	});
});

describe('replies to a student', () => {
	it.each([
		['notice', 'patch A went green', false],
		['notice', 'tan in 2010, green now', false],
		['notice', 'tan in 2010 and green in 2026', true],
		['notice', 'tan in 2010 and green in 2026 because it was planted', false],
		['think', 'the mangroves grew back', false],
		['think', 'they grew back because it looks green', false],
		['think', 'they grew back because NASA reports it', true],
		['check', 'something else maybe', false],
		['check', 'ask people who live there', true]
	] as const)('%s: %s', (id, text, good) => expect(reply(id, text)?.good).toBe(good));
	it('waits until there is something to answer', () => expect(reply('notice', ' tan ')).toBeUndefined());
});

describe('Palaw measurements', () => {
	it('agrees with the values shown for patch A and names water, cloud and the edge', async () => {
		vi.stubGlobal('fetch', async () => new Response(readFileSync('static/true-future/palaw-greenness.json')));
		const grid = await loadGrid();
		const a = measure(grid, patchA.x, patchA.y);
		expect(a.kind).toBe('land');
		if (a.kind === 'land') {
			expect(Math.abs(a.before - patchA.before)).toBeLessThanOrEqual(2);
			expect(Math.abs(a.after - patchA.after)).toBeLessThanOrEqual(2);
		}
		expect(measure(grid, 300, 900).kind).toBe('water');
		expect(measure(grid, 2110, 387).kind).toBe('cloud');
		expect(measure(grid, 4, 4).kind).toBe('edge');
		expect(say({ kind: 'land', before: 50, after: 20, colours: ['', ''] })).toBe('Less green than it was.');
		vi.unstubAllGlobals();
	});
});

describe('PDF writer', () => {
	it('points every cross-reference at its object', async () => {
		const page = { jpeg: new Uint8Array([255, 216, 255, 217]), width: 10, height: 14 };
		const text = Buffer.from(await pdf([page, page], [210, 297]).arrayBuffer()).toString('latin1');
		const table = text.slice(text.lastIndexOf('xref\n0 '));
		const offsets = [...table.matchAll(/^(\d{10}) 00000 n $/gm)].map(([, at]) => Number(at));
		expect(offsets).toHaveLength(8);
		offsets.forEach((at, i) => expect(text.slice(at).startsWith(`${i + 1} 0 obj`)).toBe(true));
		expect(Number(text.match(/startxref\n(\d+)/)![1])).toBe(text.lastIndexOf('xref\n0 '));
		expect(text).toContain('/MediaBox [0 0 595.28 841.89]');
	});
});
