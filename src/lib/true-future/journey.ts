/** Places reached from the bar at the top of every hub screen. */
export const hubs = {
	start: 'Cases',
	careers: 'Careers',
	bergen: 'Road to Bergen',
	teachers: 'For teachers'
} as const;

/** The steps of each case or job, in order. The bar at the top of a step shows its trail. */
export const trails = {
	forest: ['spot', 'trust', 'explain', 'share'],
	ice: ['ice', 'floes', 'ice-cover'],
	mountain: ['slope-site', 'radar', 'readings', 'slope-graph'],
	fields: ['fields', 'pencil', 'irrigation'],
	beach: ['beach', 'shoreline'],
	habitat: ['habitat', 'field-check']
} as const;

export type Step = keyof typeof screens;
export type Trail = keyof typeof trails;
export type Screen = {
	/** Name in the trail, or in the page title for a screen without one. */
	name: string;
	title: string;
	tag?: string;
	back?: readonly [Step, string];
	next?: readonly [Step, string];
	note?: string;
};

export const screens = {
	start: { name: 'Start', title: 'Did the forest come back?', tag: 'True Green · Palaw, Myanmar' },

	// The flagship case. Each of these screens has its own component.
	spot: { name: 'Spot', title: 'What changed?' },
	trust: { name: 'Trust', title: 'How much of the change was real?' },
	explain: { name: 'Explain', title: 'What would you tell the scientist?' },
	share: { name: 'Share', title: 'Put it on the wall.' },

	ice: {
		name: 'Look',
		tag: 'True Blue · East Greenland',
		title: 'Could you count every piece of ice?',
		next: ['floes', 'Try the ice model']
	},
	floes: {
		name: 'Predict',
		tag: 'Make a prediction',
		title: 'What if the ice breaks apart?',
		next: ['ice-cover', 'Check the result']
	},
	'ice-cover': {
		name: 'Check',
		tag: 'The explanation',
		title: 'Same ice cover, different counts.',
		next: ['ship', 'Read a real ice picture']
	},

	'slope-site': {
		name: 'Visit',
		tag: 'Geologist · Northern Norway',
		title: 'Is this mountain moving?',
		next: ['radar', 'See how radar works'],
		note: 'Photos by H. Bunkholt, NGU via NVE'
	},
	radar: {
		name: 'Radar',
		tag: 'Satellite radar',
		title: 'How can we spot millimetres of movement?',
		next: ['readings', 'Compare the slopes'],
		note: 'Distance change exaggerated'
	},
	readings: {
		name: 'Plot',
		tag: 'Geologist · Norway',
		title: 'Which slope would you check first?',
		next: ['slope-graph', 'Check your decision']
	},
	'slope-graph': {
		name: 'Decide',
		tag: 'Your decision',
		title: 'Visit slope B first.',
		next: ['careers', 'Try another job']
	},

	fields: {
		name: 'Look',
		tag: 'Warm-up · Kansas, USA',
		title: 'Why are these fields round?',
		next: ['pencil', 'Try the pencil model']
	},
	pencil: {
		name: 'Model',
		tag: 'Try a model',
		title: 'Same shape, different colours.',
		next: ['irrigation', 'See how it works']
	},
	irrigation: {
		name: 'Explain',
		tag: 'The explanation',
		title: 'A sprinkler draws the circle.',
		next: ['spot', 'Take the forest case']
	},

	'satellite-basics': {
		name: 'How satellites see',
		tag: 'How it works',
		title: 'How does a satellite make an image?',
		back: ['start', 'All cases'],
		next: ['spot', 'Take the forest case'],
		note: 'Sentinel-2 records 13 bands. This diagram uses three.'
	},

	careers: { name: 'Careers', title: 'Can the ship get through?' },
	ship: { name: 'Ice analyst', title: 'Where can the ship go?', back: ['careers', 'Careers'] },
	cloud: { name: 'Forest monitoring analyst', title: 'Was it cut, or was it cloud?', back: ['careers', 'Careers'] },
	beach: {
		name: 'Measure',
		tag: 'Coastal planner · Ghana',
		title: 'Where is the sea getting closer?',
		next: ['shoreline', 'Check your decision']
	},
	shoreline: {
		name: 'Decide',
		tag: 'Your decision',
		title: 'Start at beach A.',
		next: ['careers', 'Try another job']
	},
	habitat: {
		name: 'Compare',
		tag: 'Ecologist · Surrey, UK',
		title: 'Which label needs a second look?',
		next: ['field-check', 'Check your decision']
	},
	'field-check': {
		name: 'Decide',
		tag: 'Your decision',
		title: 'Recheck plot B.',
		next: ['careers', 'Try another job']
	},

	bergen: { name: 'Road to Bergen', title: 'Ask a space agency leader' },
	teachers: { name: 'For teachers', title: 'Did the forest come back?' },
	resources: {
		name: 'Keep exploring',
		title: 'Where will you look next?',
		back: ['bergen', 'Road to Bergen'],
		next: ['sources', 'Sources and credits']
	},
	sources: {
		name: 'Sources and credits',
		title: 'Where did the evidence come from?',
		back: ['start', 'All cases'],
		next: ['resources', 'Keep exploring']
	}
} as const;

/** Addresses from the first version of the lessons, and the screens that replaced them. */
export const moved: Record<string, Step> = {
	river: 'spot',
	'date-clue': 'spot',
	match: 'spot',
	patches: 'spot',
	'colour-clue': 'spot',
	evidence: 'explain',
	report: 'explain',
	example: 'explain',
	'exit-ticket': 'bergen'
};

export function isStep(value: string): value is Step {
	return Object.hasOwn(screens, value);
}

export function trailOf(step: Step): readonly Step[] | undefined {
	return Object.values(trails).find((steps) => (steps as readonly Step[]).includes(step));
}
