import { it, expect } from 'vitest';
import { topics } from '../../src/lib/domain/chair';
import { collectionFor, candidates, application } from '../../src/lib/domain/collections';
import { parseUrlState, queryString } from '../../src/lib/state/url';
import type { Product } from '../../src/lib/domain/types';
import { parity } from './fixtures';
const products: Product[] = parity('catalogue_normalised.json');
const ids = (topic: string, app?: string) => candidates(products, collectionFor(topic)!, app).map((p) => p.id);
it('each topic is the deduplicated union of its applications and round trips public links', () => {
	expect(Object.keys(topics)).toHaveLength(9);
	for (const key of Object.keys(topics)) {
		const c = collectionFor(key)!;
		const combined = c.apps.flatMap((a) => {
			const link = 'v=1&way=env&explore=' + key + '&application=' + a.id;
			const state = parseUrlState(new URLSearchParams(link)).state;
			expect(state.application).toBe(a.id);
			expect(parseUrlState(new URLSearchParams(queryString(state))).state.explore).toBe(key);
			return ids(key, a.id);
		});
		expect(ids(key).sort()).toEqual([...new Set(combined)].sort());
	}
	expect(parseUrlState(new URLSearchParams('v=1&explore=forest&application=heat')).state.application).toBeUndefined();
	expect(collectionFor('constructor')).toBeUndefined();
});
it('mangroves have common inputs across both routes, aquatic products remain separate', () => {
	expect(ids('coasts', 'mangroves')).toEqual(ids('conservation', 'mangroves'));
	expect(application(collectionFor('coasts')!, 'mangroves')?.subject).toBe('mangrove');
	expect(ids('coasts', 'mangroves')).toEqual(expect.arrayContaining(['ga-sentinel1-nrb', 'landsat-c2-sr']));
	expect(ids('quality')).toEqual([]);
	expect(ids('coasts', 'colour')).toEqual([]);
});
it('applications distinguish seasonal scenes, mosaics, displacement and vegetation inputs', () => {
	for (const key of ['alos2-palsar2-global-mosaics-rtc', 'risat1a-eos04-india-mosaic', 'proba-v-l3-toc', 'opera-disp-sentinel1'])
		expect(ids('coasts', 'flood')).not.toContain(key);
	expect(ids('land', 'movement')).toEqual(['opera-disp-sentinel1']);
	expect(ids('forest', 'cover')).toContain('alos2-palsar2-global-mosaics-rtc');
	expect(ids('forest', 'loss')).not.toContain('alos2-palsar2-global-mosaics-rtc');
	expect(ids('forest', 'recovery')).toContain('sentinel2-level2a');
	expect(ids('forest', 'recovery')).not.toContain('ga-sentinel1-nrb');
	expect(ids('ocean')).not.toContain('opera-rtc-sentinel1');
});
