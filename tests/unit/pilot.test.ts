import { it, expect } from 'vitest';
import { chair, topics } from '../../src/lib/domain/chair';
import { proposeStudy, role, exceptions, unanswered, encode, decode, type Study } from '../../src/lib/domain/pilot';
import { NEUTRAL_STATE, matchingCriteria, toFilterState } from '../../src/lib/domain/explorer';
import { OPTICAL_AND_RADAR, metadataFilter } from '../../src/lib/domain/filters';
import { loadGuidance } from '../../src/lib/domain/purpose';
import { groupAndSort } from '../../src/lib/domain/matching';
import { presentResults } from '../../src/lib/domain/presentation';
import { queryString, parseUrlState, hasMeaningfulState } from '../../src/lib/state/url';
import type { Product } from '../../src/lib/domain/types';
import { parity, readJson } from './fixtures';

const g = loadGuidance(readJson('data/purpose_guidance.json'));
const products: Product[] = parity('catalogue_normalised.json');
const pair: Study = { subject: 'mangrove', focus: 'both', task: 'map', signal: 'pair', limit: 'unknown', output: 'inputs', constraint: 'unknown' };
it('both Chair routes use the same case and stable IDs with different contextual checks', () => {
	expect(chair.priorities.blue?.check).not.toBe(chair.priorities.green?.check);
	for (const [priority, topic] of [
		['blue', 'coasts'],
		['green', 'conservation']
	]) {
		const s = { ...pair, priority, topic };
		expect(topics[topic!]?.[1]).toContain('mangrove');
		for (const m of ['env', 'task', 'measure'] as const) {
			expect(unanswered(m, s)).toBeUndefined();
			const { next } = proposeStudy(m, s, NEUTRAL_STATE, g, null);
			expect(next.family).toBe(OPTICAL_AND_RADAR);
			const ids = metadataFilter(products, toFilterState(next)).map((p) => p.id);
			expect(ids).toEqual(expect.arrayContaining(['landsat-c2-sr', 'ga-sentinel1-nrb']));
			expect(decode(parseUrlState(new URLSearchParams(queryString(next))).state.study)).toEqual(s);
		}
	}
});
it('keeps required criteria through suggestions, including evidence gaps', () => {
	const state = {
		...NEUTRAL_STATE,
		criteria: { revisit_days: { mode: 'required' as const, value: 5 }, spatial_resolution_m: { mode: 'required' as const, value: 10 } },
		shortlist: ['landsat-c2-sr'],
		compare: ['landsat-c2-sr']
	};
	for (const m of ['env', 'task', 'measure'] as const) {
		const { next } = proposeStudy(m, { ...pair, subject: 'wetland' }, state, g, null);
		expect(next.criteria).toMatchObject(state.criteria);
		expect(next.shortlist).toEqual(state.shortlist);
		expect(next.compare).toEqual(state.compare);
		const criteria = matchingCriteria(next);
		const results = presentResults(groupAndSort(metadataFilter(products, toFilterState(next)), { criteria }), criteria);
		expect(results.counts.needsEvidence).toBeGreaterThan(0);
		expect(results.counts.outsideRequired).toBeGreaterThan(0);
	}
});
it('flags known measurement limitations by product ID and leaves the aquatic gap empty', () => {
	for (const id of Object.keys(exceptions)) {
		const product = products.find((p) => p.id === id)!;
		expect(product).toBeDefined();
		expect(role('task', pair, product)[1]).toBe(product.product_name + ' · ' + exceptions[id]);
	}
	const { next } = proposeStudy('measure', { subject: 'aquatic', signal: 'aquatic', limit: 'unknown' }, NEUTRAL_STATE, g, null);
	expect(next.family).toBe('Aquatic Reflectance');
	expect(metadataFilter(products, toFilterState(next))).toHaveLength(0);
	expect(decode('1.__proto__')).toEqual({});
	expect(decode(encode(pair))).toEqual(pair);
});

it('discovery-only topics link to all families without leaking an unrelated subject or replacing technical requirements', () => {
	for (const [priority, topic] of [
		['blue', 'ice'],
		['blue', 'ocean'],
		['green', 'farms'],
		['green', 'degradation']
	] as const) {
		const confirmed = { mode: 'required' as const, value: 16 };
		const { next } = proposeStudy(
			'env',
			{ ...pair, priority, topic },
			{ ...NEUTRAL_STATE, family: 'Aquatic Reflectance', criteria: { revisit_days: confirmed }, shortlist: ['stable-id'] },
			g,
			null
		);
		const parsed = parseUrlState(new URLSearchParams(queryString(next)));
		expect(parsed.issues).toEqual([]);
		expect(parsed.state.study).toBe('1.' + priority + '.' + topic);
		expect(hasMeaningfulState(parseUrlState(new URLSearchParams({ v: '1', way: 'env', study: next.study! })))).toBe(true);
		expect(parsed.state.purpose).toBeNull();
		expect(parsed.state.family).toBe(NEUTRAL_STATE.family);
		expect(parsed.state.criteria.revisit_days).toEqual(confirmed);
		expect(parsed.state.shortlist).toEqual(['stable-id']);
	}
	for (const study of ['1.green.ice', '1.blue.ice.forest', '1.blue.coasts', '1.blue.private']) {
		expect(parseUrlState(new URLSearchParams({ v: '1', way: 'env', study })).state.study).toBeUndefined();
	}
});
