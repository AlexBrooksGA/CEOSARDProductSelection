/**
 * Guided studies for the 2027 pilot: the questions each method asks, the public study key,
 * the settings a study proposes and how each product relates to it. Illustrative and unreviewed;
 * see docs/purpose-journey/PILOT-2027.md. Pure: no UI, storage or network.
 */
import { cases, chair, topics, type CaseId } from './chair';
import { cloneState, type ExplorerState } from './explorer';
import { ALL_FAMILIES, OPTICAL_AND_RADAR } from './filters';
import { EMPTY_ANSWERS, proposePurpose, type Guidance, type PurposeAnswers } from './purpose';
import type { Product } from './types';
import type { PresentedResult } from './presentation';

export const methods = {
	env: 'Explore by environment',
	task: 'Start with my task',
	measure: 'Choose by measurement and requirements',
	v2: 'Original questions · v2'
};
export type Way = keyof typeof methods;
export type Method = Exclude<Way, 'v2'>;
export const isWay = (x: unknown): x is Way => typeof x === 'string' && Object.hasOwn(methods, x);
const entries = (obj: Record<string, string>) => Object.entries(obj);
const labels = {
	priority: Object.fromEntries(Object.entries(chair.priorities).map(([k, p]) => [k, p.title])),
	topic: Object.fromEntries(Object.entries(topics).map(([k, p]) => [k, p[0]])),
	subject: Object.fromEntries(Object.entries(cases).map(([k, p]) => [k, p.name])),
	focus: { both: 'Both open water and canopy', water: 'Open water', canopy: 'Canopy change' },
	task: { map: 'Map extent', monitor: 'Monitor over time', detect: 'Detect a change', measure: 'Measure a quantity', combine: 'Combine observations' },
	output: { inputs: 'Inputs I can process', finished: 'A finished result', either: 'Show both' },
	continuity: { archive: 'A consistent archive', ongoing: 'Future updates', both: 'Past and future' },
	validation: { field: 'I have reference observations', needed: 'I need a validation plan' },
	constraint: {
		season: 'Usable seasonal dates',
		fine: 'Fine detail · prefer 10 m',
		region: 'Regional coverage · prefer 30 m',
		unknown: 'No preference yet'
	},
	signal: {
		pair: 'Optical reflectance and radar backscatter',
		optical: 'Optical reflectance',
		radar: 'Radar backscatter',
		aquatic: 'Aquatic Reflectance'
	},
	limit: {
		strict: 'Require 10 m or finer',
		prefer: 'Prefer 30 m or finer',
		rapid: 'Require revisit within 5 days',
		unknown: 'Unknown · keep current criteria'
	}
};
export type Key = keyof typeof labels;
export type Study = Partial<Record<Key, string>> & { subject?: CaseId };
// Public study schema 1. Keep the order stable, even when reordering the questions.
export const studyKeys: readonly Key[] = ['priority', 'topic', 'subject', 'focus', 'task', 'output', 'continuity', 'validation', 'constraint', 'signal', 'limit'];
export const label = (k: Key, id: string) => (labels[k] as Record<string, string>)[id];
export function encode(s: Study) {
	return (
		'1.' +
		studyKeys
			.map((k) => s[k] || '')
			.join('.')
			.replace(/\.+$/, '')
	);
}
export function decode(code?: string): Study {
	const [version, ...values] = (code ?? '').split('.');
	if (version !== '1' || values.length > studyKeys.length) return {};
	const out: Partial<Record<Key, string>> = {};
	for (const [i, value] of values.entries()) {
		if (!value) continue;
		const k = studyKeys[i]!;
		if (!Object.hasOwn(labels[k], value)) return {};
		out[k] = value;
	}
	return out as Study;
}
export type Question = { key: Key; title: string; hint: string; options: string[][] };
export function questions(m: Method, s: Study): Question[] {
	const list: Question[] = [];
	function add(key: Key, title: string, hint: string, options = entries(labels[key])) {
		list.push({ key, title, hint, options });
	}
	const c = s.subject;
	if (m === 'env') {
		add('priority', 'Which environment are you studying?', 'Choose a landscape to see relevant questions and checks.');
		const p = chair.priorities[s.priority ?? ''];
		if (!p) return list;
		add(
			'topic',
			'What are you studying?',
			'Select an environment to see the available studies.',
			Object.entries(p.topics).map(([k, v]) => [k, v[0]])
		);
		const ids = p.topics[s.topic ?? '']?.[1];
		if (!ids?.length) return list;
		add(
			'subject',
			'What change do you want to see?',
			p.check,
			ids.map((id) => [id, cases[id].name])
		);
	} else if (m === 'task') {
		add('task', 'What do you need to do?', 'Your task determines the processing and evidence to check.');
		add('subject', 'What are you studying?', 'Choose a study to identify possible inputs and gaps.');
	} else {
		add(
			'subject',
			'Which variable do you need?',
			'Choose a physical quantity to compare how it can be observed.',
			Object.entries(cases).map(([k, v]) => [k, v.variable])
		);
	}
	if (c === 'mangrove')
		add(
			'focus',
			'What do you need to distinguish?',
			s.priority === 'green'
				? 'Check canopy extent and habitat change across comparable tides.'
				: 'Check the tide before interpreting a change in open water.'
		);
	if (m === 'env') add('task', 'How will you use the observations?', 'This sets your validation and processing checks.');
	if (m === 'task') add('output', 'What do you need delivered?', 'Separate finished maps from observations that need processing.');
	if (m !== 'measure' && s.task === 'monitor') add('continuity', 'Which dates must connect?', 'Mission lifetime alone cannot establish usable coverage.');
	if (m !== 'measure' && s.task === 'measure')
		add('validation', 'How will you validate the estimate?', 'Independent observations help quantify uncertainty.');
	if (m === 'task') add('constraint', 'What matters most?', 'Suggestions order records. Existing requirements take precedence.');
	if (m === 'measure') {
		add(
			'signal',
			'Which measurements can you use?',
			'Only records in the chosen families enter the comparison. Other observables are flagged separately.',
			entries(labels.signal).filter(([k]) => (c === 'aquatic' ? k === 'aquatic' : c === 'forest' ? k === 'optical' : k !== 'aquatic'))
		);
		add('limit', 'Which limit matters most?', 'Required separates missing evidence and mismatches. Preferred orders records within a group.');
	}
	return list;
}
export function unanswered(m: Method, s: Study) {
	return questions(m, s).find((q) => !q.options.some(([id]) => id === s[q.key]));
}
export function signal(s: Study) {
	if (s.subject === 'aquatic') return 'aquatic';
	if (s.subject === 'forest') return 'optical';
	return s.signal && s.signal !== 'aquatic' ? s.signal : 'pair';
}
/** Discovery topics have no measurement recommendation. Never borrow one from a retained subject. */
export function discoveryTopic(s: Study) {
	if (!s.priority || !s.topic) return;
	const topic = chair.priorities[s.priority]?.topics[s.topic];
	if (topic && topic[1].length === 0) return topic[0];
}
export function isDiscoveryCode(code: string) {
	const { priority, topic } = decode(code);
	return Boolean(discoveryTopic({ priority, topic })) && encode({ priority, topic }) === code;
}
export function proposeStudy(m: Method, s: Study, current: ExplorerState, g: Guidance, prior: PurposeAnswers | null) {
	if (m === 'env' && discoveryTopic(s)) {
		const next = cloneState(current);
		next.purpose = null;
		next.guidanceVersion = null;
		next.profileId = null;
		next.family = ALL_FAMILIES;
		next.way = m;
		next.study = encode({ priority: s.priority, topic: s.topic });
		delete next.guide;
		return { next, answers: EMPTY_ANSWERS, retained: ['existing technical limits', 'other filters', 'shortlist and comparison'] };
	}
	const wet = s.subject === 'wetland',
		forest = s.subject === 'forest',
		aquatic = s.subject === 'aquatic';
	const a: PurposeAnswers = {
		...EMPTY_ANSWERS,
		notes: prior?.notes ?? '',
		experience: prior?.experience ?? null,
		theme: wet ? 'water' : forest ? 'forests' : aquatic ? 'coasts' : s.priority === 'green' ? 'biodiversity' : 'coasts',
		need: aquatic
			? 'water-colour'
			: forest
				? 'vegetation'
				: s.subject === 'mangrove' && s.focus === 'canopy'
					? s.priority === 'green'
						? 'vegetation'
						: 'land-cover'
					: 'water',
		use: s.task === 'monitor' || s.task === 'detect' ? 'change' : (s.task ?? null),
		timeframe:
			wet || (s.task === 'monitor' && s.continuity === 'archive') ? 'long' : s.task === 'monitor' && s.continuity === 'ongoing' ? 'ongoing' : null,
		frequency: wet || s.constraint === 'season' ? 'seasonal' : null
	};
	const base = proposePurpose(a, g, current);
	const next = cloneState(current);
	next.purpose = base.next.purpose;
	next.guidanceVersion = g.version;
	next.profileId = null;
	next.way = m;
	next.study = encode(s);
	delete next.guide;
	next.family = (
		{ pair: OPTICAL_AND_RADAR, optical: 'Surface Reflectance', radar: 'Synthetic Aperture Radar', aquatic: 'Aquatic Reflectance' } as Record<
			string,
			string
		>
	)[signal(s)]!;
	const suggests = wet || s.constraint === 'region';
	if (suggests) next.criteria.geographic_coverage ??= { mode: 'preferred', value: 'Continental or multi-country' };
	if (suggests || s.constraint === 'fine') next.criteria.spatial_resolution_m ??= { mode: 'preferred', value: s.constraint === 'fine' ? 10 : 30 };
	// Existing edits and relaxed limits win when returning to a completed study.
	if (s.limit !== decode(current.study).limit) {
		if (s.limit === 'strict' && current.criteria.spatial_resolution_m?.mode !== 'required')
			next.criteria.spatial_resolution_m = { mode: 'required', value: 10 };
		if (s.limit === 'rapid' && current.criteria.revisit_days?.mode !== 'required') next.criteria.revisit_days = { mode: 'required', value: 5 };
		if (s.limit === 'prefer' && !current.criteria.spatial_resolution_m) next.criteria.spatial_resolution_m = { mode: 'preferred', value: 30 };
	}
	return { next, answers: a, retained: base.retained };
}

export const exceptions: Record<string, string> = {
	'opera-disp-sentinel1': 'Surface displacement measures motion along the radar line of sight. It cannot substitute for backscatter.',
	'alos2-palsar2-global-mosaics-rtc': 'An annual mosaic loses individual wet and dry dates. Use it for context only.',
	'risat1a-eos04-india-mosaic': 'Check the mosaic dates and footprint before inferring a season.',
	'nrcan-rcm-pol': 'Polarimetric data require separate processing. Check which backscatter quantities can be derived.'
};
export function role(m: Method, s: Study, p: Product) {
	const optical = p.product_family === 'Surface Reflectance';
	const radar = p.product_family === 'Synthetic Aperture Radar';
	const other = exceptions[p.id];
	if (other) return ['Different measurement or time basis', p.product_name + ' · ' + other] as const;
	if (!p.ceos_ard_verified) return ['Wider discovery · verify assessment', 'Check the record status, bands and processing with the provider.'] as const;
	if (
		s.subject === 'aquatic' ||
		(s.subject === 'forest' && !optical) ||
		(!optical && !radar) ||
		(signal(s) === 'optical' && !optical) ||
		(signal(s) === 'radar' && !radar)
	)
		return p.product_family === 'Aquatic Reflectance' && s.subject === 'aquatic'
			? (['Water-specific input', 'Validate the retrieval locally.'] as const)
			: (['Outside the study', 'The current family filter has been broadened. No equivalence is assumed.'] as const);
	const info = optical
		? 'Reflected sunlight can distinguish vegetation and open water. Mask cloud, shadow and haze.'
		: 'Radar return depends on roughness, moisture and structure. Check polarisation and incidence angle. Flooded forest can brighten.';
	if (m === 'env') return [optical ? 'Optical · vegetation and water' : 'Radar · surface and inundation', info] as const;
	if (m === 'task') {
		const complementary = signal(s) === 'pair' && (s.focus === 'water' || s.subject === 'wetland' ? optical : radar);
		return [
			complementary ? 'Complementary observations' : s.output === 'finished' ? 'Processing required · no finished layer' : 'Inputs to process',
			info
		] as const;
	}
	return ['Selected measurement families', info] as const;
}
export function splitByRole(m: Method, s: Study, items: PresentedResult[]) {
	const groups = new Map<string, { name: string; reasons: Set<string>; items: PresentedResult[]; order: number }>();
	for (const item of items) {
		const [name, why] = role(m, s, item.result.product);
		const order =
			name.startsWith('Different') || name.startsWith('Outside') || name.startsWith('Wider')
				? 3
				: name.startsWith('Complementary') || (m === 'env' && name.startsWith(s.priority === 'blue' ? 'Optical' : 'Radar'))
					? 1
					: 0;
		const group = groups.get(name) ?? { name, reasons: new Set<string>(), items: [] as PresentedResult[], order };
		group.items.push(item);
		group.reasons.add(why);
		groups.set(name, group);
	}
	return [...groups.values()].sort((a, b) => a.order - b.order);
}
export function advice(m: Method, s: Study) {
	const c = cases[s.subject!];
	const priority =
		m === 'env'
			? s.subject === 'mangrove'
				? (chair.priorities[s.priority ?? '']?.check ?? '')
				: s.subject === 'wetland'
					? 'Compare seasonal coverage.'
					: s.subject === 'forest'
						? 'Compare vegetation signals.'
						: 'Check water-specific processing.'
			: m === 'task'
				? 'Compare processing steps and validation evidence.'
				: 'Compare reported limits and missing metadata first.';
	const check = [
		s.subject === 'mangrove' && s.focus
			? (
					{ both: 'Check open water and canopy together.', water: 'Prioritise open water extent.', canopy: 'Prioritise canopy change.' } as Record<
						string,
						string
					>
				)[s.focus]
			: '',
		c.check,
		s.task === 'monitor' ? 'Verify continuity across sensor changes and missing dates.' : '',
		s.task === 'monitor' && (s.continuity === 'ongoing' || s.continuity === 'both') ? 'Confirm future acquisition and release plans.' : '',
		s.task === 'measure'
			? s.validation === 'field'
				? 'Reserve independent samples to estimate error.'
				: 'Plan field validation and report uncertainty.'
			: '',
		s.task === 'combine' ? 'Align dates, grids and calibration.' : '',
		s.task === 'map' ? 'Validate class boundaries.' : '',
		s.task === 'detect' ? 'Check for false detections against a stable baseline.' : '',
		s.constraint === 'season' ? 'Count usable dates in each season.' : ''
	]
		.filter(Boolean)
		.join(' ');
	const action =
		m === 'task'
			? 'Check the processing instructions in Details. ' + c.action
			: m === 'measure'
				? 'Inspect missing fields in Details. Relax a Required limit to Preferred to compare trade-offs.'
				: c.action;
	return { priority, check, action };
}
