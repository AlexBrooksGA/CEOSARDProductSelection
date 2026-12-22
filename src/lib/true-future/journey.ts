/** Places reached from the bar at the top of every hub screen. */
export const hubs = {
	pictures: 'Explore',
	ask: 'Ask anything',
	bergen: 'Road to Bergen',
	teachers: 'For teachers'
} as const;

/** The steps of each story, in order. The bar at the top of a step shows its trail. */
export const trails = {
	circles: ['start', 'closer', 'sprinkler', 'wonder'],
	ice: ['ice', 'floes', 'ice-cover', 'wonder-ice'],
	forest: ['spot', 'trust', 'explain', 'wonder-forest'],
	ship: ['ship', 'wonder-ship'],
	mountain: ['slope-site', 'radar', 'readings', 'slope-graph', 'wonder-mountain'],
	beach: ['beach', 'shoreline'],
	habitat: ['habitat', 'field-check'],
	question: ['ask', 'shape', 'find-out', 'share']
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
	// Explore. The gallery opens True Future, and the Kansas story is its first picture.
	pictures: { name: 'Explore', title: 'Pick a strange picture.' },
	start: { name: 'Guess', title: 'What on Earth made this?' },
	closer: { name: 'Go closer', title: 'Look for the thin line.' },
	sprinkler: { name: 'What made it', title: 'A sprinkler draws the circle.' },
	wonder: { name: 'Wonder', title: 'What’s bugging you now?' },
	'wonder-ice': { name: 'Wonder', title: 'What’s bugging you now?' },
	'wonder-forest': { name: 'Wonder', title: 'What’s bugging you now?' },
	'wonder-ship': { name: 'Wonder', title: 'What’s bugging you now?' },
	'wonder-mountain': { name: 'Wonder', title: 'What’s bugging you now?' },

	// Ask anything.
	ask: { name: 'Ask', title: 'What do you want to know?' },
	examples: { name: 'Examples', title: 'Borrow one.' },
	shape: { name: 'Shape it', title: 'Make it a question you can answer', back: ['ask', 'Start again'] },
	'find-out': { name: 'Find out', title: 'How will you find out?', back: ['shape', 'Shape it'] },
	share: { name: 'Share', title: 'Put it on the wall. Or take it to Bergen.' },

	// The finished example. Its steps stand in for the student's own.
	compare: { name: 'Finished example', title: 'Were they always here?', back: ['examples', 'Finished example'] },
	count: { name: 'Finished example', title: '3 round fields in 1975. More than 70 in 2023.', back: ['examples', 'Finished example'] },

	// The forest story. Each of these screens has its own component.
	spot: { name: 'Spot', title: 'What changed?' },
	trust: { name: 'Trust', title: 'How much of the change was real?' },
	explain: { name: 'Explain', title: 'What would you tell the scientist?' },

	ice: {
		name: 'Look',
		tag: 'True Blue · East Greenland',
		title: 'Could you count every piece of ice?',
		next: ['floes', 'What if it breaks?']
	},
	floes: { name: 'Predict', title: 'The ice breaks apart.' },
	'ice-cover': { name: 'Check', title: 'Still 25%.' },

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
		next: ['wonder-mountain', 'So now I’m wondering…']
	},

	'satellite-basics': {
		name: 'How satellites see',
		tag: 'How it works',
		title: 'How does a satellite make an image?',
		next: ['pictures', 'Pick a strange picture'],
		note: 'Sentinel-2 records 13 bands. This diagram uses three.'
	},

	ship: { name: 'Make the call', title: 'Can the ship get through?' },
	cloud: { name: 'Forest monitoring analyst', title: 'Was it cut, or was it cloud?' },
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
		next: ['pictures', 'Show me another picture']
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
		next: ['pictures', 'Show me another picture']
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
		back: ['pictures', 'All pictures'],
		next: ['resources', 'Keep exploring']
	}
} as const;

/** Addresses from earlier versions of the lessons, and the screens that replaced them. */
export const moved: Record<string, Step> = {
	river: 'spot',
	'date-clue': 'spot',
	match: 'spot',
	patches: 'spot',
	'colour-clue': 'spot',
	evidence: 'explain',
	report: 'explain',
	example: 'explain',
	'exit-ticket': 'bergen',
	fields: 'start',
	pencil: 'closer',
	irrigation: 'sprinkler',
	careers: 'pictures'
};

/** The screen at /true-future itself. */
export const opening: Step = 'pictures';

export function stepPath(step: Step) {
	return '/true-future' + (step === opening ? '' : '/' + step);
}

export function isStep(value: string): value is Step {
	return Object.hasOwn(screens, value);
}

export function trailOf(step: Step): readonly Step[] | undefined {
	return Object.values(trails).find((steps) => (steps as readonly Step[]).includes(step));
}
