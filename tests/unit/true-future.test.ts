import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { moved, screens, trails, type Screen } from '../../src/lib/true-future/journey';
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
