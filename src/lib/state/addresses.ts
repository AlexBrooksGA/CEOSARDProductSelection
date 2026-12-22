/**
 * Readable public addresses. The app works with the compact query contract in url.ts
 * (`fam=sr`, `res=req:10`, `sl=…`), which is also what sessions store and older links use.
 * This module is the boundary: `addressParams` reads a public address (or an older link)
 * into the compact form, and `publicAddress` writes the readable form, for example
 * `/explore/true-blue/coasts-and-estuaries` or `/results?family=surface-reflectance`.
 * See docs/STATE_CONTRACT.md.
 */
import { topics } from '../domain/chair';
import { collectionFor } from '../domain/collections';
import { decode, encode, studyKeys as schema, type Study } from '../domain/pilot';
import { productId, productPath } from '../domain/product-links';
import { KNOWN_PARAMS, URL_VERSION } from './url';

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
/** Compact parameters implied by each discovery path, and the path for each collection stage. */
const routes = new Map<string, Record<string, string>>();
const stages = new Map<string, string>();
function stage(path: string, explore: string, application?: string) {
	routes.set(path, { way: 'env', explore, ...(application ? { application } : {}) });
	stages.set(explore + '/' + (application ?? ''), path);
}
stage('/explore', 'themes');
stage('/catalogue', 'all');
for (const theme of ['blue', 'green']) stage('/explore/true-' + theme, theme);
for (const id of Object.keys(topics)) {
	const collection = collectionFor(id)!;
	const path = '/explore/true-' + collection.priority + '/' + slug(collection.title);
	stage(path, id);
	for (const app of collection.apps) stage(path + '/' + slug(app.name), id, app.id);
}
const methods = new Map(Object.entries({ env: 'environment', task: 'task', measure: 'measurement', v2: 'questions' }));
for (const [way, name] of methods) {
	routes.set('/guide/' + name, { guide: way });
	routes.set('/explore/by-' + name, { way });
}
routes.set('/results', {});
export const isDiscoveryPath = (path: string) => routes.has(path);
/** Every discovery address; the static artifact build emits a page for each. */
export const discoveryPaths = () => [...routes.keys()];

/** Compact parameter name → public name. */
const keys = new Map(
	Object.entries({
		q: 'search',
		fam: 'family',
		prov: 'provider',
		ops: 'status',
		src: 'source',
		mim: 'include-missions',
		unk: 'unknown-values',
		sl: 'selected',
		cmp: 'compare',
		p: 'profile',
		pu: 'purpose',
		gv: 'guidance-version',
		way: 'method',
		look: 'layout',
		explore: 'collection',
		res: 'resolution-metres',
		rev: 'revisit-days',
		bits: 'bit-depth',
		cov: 'coverage',
		cqas: 'quality-view'
	})
);
const reverse = (map: Map<string, string>) => new Map([...map].map(([a, b]) => [b, a]));
const internal = reverse(keys);
/** Compact value → public value, for parameters whose values are also renamed. */
const values = new Map<string, Map<string, string>>([
	['way', methods],
	['guide', methods],
	[
		'look',
		new Map([
			['a', 'coast-to-canopy'],
			['b', 'question-first']
		])
	],
	['mim', new Map([['1', 'yes']])],
	[
		'fam',
		new Map(
			Object.entries({
				sr: 'surface-reflectance',
				st: 'surface-temperature',
				sar: 'synthetic-aperture-radar',
				'sr-sar': 'surface-reflectance-and-radar',
				ar: 'aquatic-reflectance',
				ntl: 'night-time-lights'
			})
		)
	]
]);
const internalValues = new Map([...values].map(([key, aliases]) => [key, reverse(aliases)]));
const criteria = new Set(['res', 'rev', 'bits', 'cov']);
const studyKeys = new Set<string>(schema);
/** True for parameters that belong to the explorer, in either form; anything else is passed through untouched. */
export function isSetting(key: string) {
	return KNOWN_PARAMS.has(key) || internal.has(key) || (key.startsWith('study-') && studyKeys.has(key.slice(6)));
}

export function addressParams(path: string, search: URLSearchParams) {
	const params = new URLSearchParams();
	const study: Study = {};
	const lists = new Map<string, string[]>();
	for (const [name, raw] of search) {
		if (name.startsWith('study-') && studyKeys.has(name.slice(6))) {
			Object.assign(study, { [name.slice(6)]: raw });
			continue;
		}
		const key = internal.get(name) ?? name;
		if (name === 'selected' || name === 'compare') {
			if (!lists.has(key)) lists.set(key, []);
			lists.get(key)!.push(productId(raw));
			continue;
		}
		let value = internalValues.get(key)?.get(raw) ?? raw;
		if (criteria.has(key))
			value = value
				.replace(/^required-/, 'req:')
				.replace(/^preferred-/, 'pref:')
				.replace(/^unused-/, 'ign:');
		params.append(key, value);
	}
	for (const [key, list] of lists) params.set(key, list.join(','));
	if (Object.keys(study).length) params.set('study', encode(study));
	const route = routes.get(path);
	if (route) for (const [key, value] of Object.entries(route)) params.set(key, value);
	if (
		!params.has('v') &&
		(path === '/shortlist' || route || [...search.keys()].some((key) => isSetting(key) && key !== 'quality-view' && key !== 'cqas'))
	) {
		params.set('v', URL_VERSION);
	}
	return params;
}

export function publicAddress(path: string, query: string) {
	const state = new URLSearchParams(query);
	state.delete('v');
	if (path === '/' || routes.has(path)) {
		const guide = state.get('guide');
		const way = state.get('way');
		const collection = stages.get(state.get('explore') + '/' + (state.get('application') ?? ''));
		if (guide && methods.has(guide)) path = '/guide/' + methods.get(guide);
		else if (collection) path = collection;
		else if (way && methods.has(way) && [...state.keys()].every((k) => ['way', 'look', 'cqas'].includes(k))) path = '/explore/by-' + methods.get(way);
		else path = state.size ? '/results' : '/';
		for (const [key, value] of Object.entries(routes.get(path) ?? {})) {
			if (state.get(key) === value) state.delete(key);
		}
	}
	const params = new URLSearchParams();
	for (const [key, raw] of state) {
		const name = keys.get(key) ?? key;
		if (key === 'sl' || key === 'cmp') {
			for (const id of raw.split(',')) params.append(name, decodeURIComponent(productPath(id).slice('/products/'.length)));
		} else if (key === 'study') {
			for (const [k, v] of Object.entries(decode(raw))) params.set('study-' + k, v);
		} else {
			let value = values.get(key)?.get(raw) ?? raw;
			if (criteria.has(key))
				value = value
					.replace(/^req:/, 'required-')
					.replace(/^pref:/, 'preferred-')
					.replace(/^ign:/, 'unused-');
			params.append(name, value);
		}
	}
	return { path, params };
}
