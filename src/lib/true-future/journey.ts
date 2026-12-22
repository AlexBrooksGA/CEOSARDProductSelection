export const sections = {
	Start: 'start', Patterns: 'fields', Pixels: 'ice', Change: 'river', Careers: 'careers', 'Go further': 'exit-ticket'
} as const;

export type Step = keyof typeof screens;
export type Screen = {
	section: keyof typeof sections;
	tag: string;
	title: string;
	back?: readonly [Step, string];
	next?: readonly [Step, string];
	progress?: readonly [number, number];
	note?: string;
};

// In journey order. Return links name their destination even on a direct visit.
export const screens = {
	'start': {
		section: 'Start', tag: 'TRUE FUTURE / GUIDED INVESTIGATION', title: 'What can you tell from space?',
		next: ['satellite-basics', 'Start with satellite basics']
	},
	'satellite-basics': {
		section: 'Start', tag: 'GETTING STARTED / OPTICAL IMAGES', title: 'How does a satellite make an image?',
		back: ['start', 'Start'], next: ['fields', 'Investigate the fields'], note: 'Sentinel-2 records 13 bands. This diagram uses three.'
	},
	'fields': {
		section: 'Patterns', tag: 'KANSAS, USA / TRUE GREEN', title: 'Why are these fields round?',
		back: ['start', 'Start'], next: ['pencil', 'Try the pencil model'], progress: [1, 3], note: 'Kansas, USA'
	},
	'pencil': {
		section: 'Patterns', tag: 'PATTERNS / TRY A MODEL', title: 'Same shape, different colours.',
		back: ['fields', 'Kansas fields'], next: ['irrigation', 'See how it works'], progress: [2, 3], note: 'Kansas, USA'
	},
	'irrigation': {
		section: 'Patterns', tag: 'PATTERNS / THE EXPLANATION', title: 'A sprinkler draws the circle.',
		back: ['pencil', 'Pencil model'], next: ['ice', 'Try the ice puzzle'], progress: [3, 3], note: 'Kansas, USA'
	},
	'ice': {
		section: 'Pixels', tag: 'EAST GREENLAND / TRUE BLUE', title: 'Could you count every piece of ice?',
		back: ['start', 'Start'], next: ['floes', 'Try the ice model'], progress: [1, 3], note: 'East Greenland'
	},
	'floes': {
		section: 'Pixels', tag: 'PIXELS / MAKE A PREDICTION', title: 'What if the ice breaks apart?',
		back: ['ice', 'Ice question'], next: ['ice-cover', 'Check the result'], progress: [2, 3], note: 'East Greenland'
	},
	'ice-cover': {
		section: 'Pixels', tag: 'PIXELS / THE EXPLANATION', title: 'Same ice cover, different counts.',
		back: ['floes', 'Ice model'], next: ['river', 'Investigate a river'], progress: [3, 3], note: 'East Greenland'
	},
	'river': {
		section: 'Change', tag: 'PALAW, MYANMAR / MANGROVES', title: 'Has the forest spread?',
		back: ['start', 'Start'], progress: [1, 6], note: 'Palaw, Myanmar'
	},
	'date-clue': {
		section: 'Change', tag: 'PALAW / A CLUE', title: 'A closer look or an earlier date?',
		back: ['river', 'Choose a date'], next: ['river', 'Choose again'], note: 'Palaw, Myanmar'
	},
	'match': {
		section: 'Change', tag: 'PALAW / SET UP THE IMAGES', title: 'Two dates. One stretch of river.',
		back: ['river', 'Choose a date'], next: ['patches', 'Look for change'], progress: [2, 6], note: 'Palaw, Myanmar'
	},
	'patches': {
		section: 'Change', tag: 'PALAW / FOLLOW THE RIVER', title: 'Which patch became darker between 2010 and 2026?',
		back: ['match', 'Match the images'], next: ['colour-clue', 'Show a clue'], progress: [3, 6], note: 'Palaw, Myanmar'
	},
	'colour-clue': {
		section: 'Change', tag: 'PALAW / A CLOSER LOOK', title: 'Look closely at patch A',
		back: ['patches', 'Compare patches'], next: ['patches', 'Choose a patch again'], note: 'Palaw, Myanmar'
	},
	'evidence': {
		section: 'Change', tag: 'PALAW / WEIGH THE EVIDENCE', title: 'What can the images tell us?',
		back: ['patches', 'Compare patches'], next: ['report', 'Write your report'], progress: [4, 6], note: 'Palaw, Myanmar'
	},
	'report': {
		section: 'Change', tag: 'PALAW / YOUR FIELD REPORT', title: 'What would you tell the scientist?',
		back: ['evidence', 'Evidence'], next: ['example', 'Compare with an example'], progress: [5, 6], note: 'Palaw, Myanmar'
	},
	'example': {
		section: 'Change', tag: 'PALAW / ONE POSSIBLE REPORT', title: 'How does your explanation compare?',
		back: ['report', 'Your report'], next: ['careers', 'Try a job'], progress: [6, 6], note: 'Palaw, Myanmar'
	},
	'careers': {
		section: 'Careers', tag: 'CAREERS / CHOOSE YOUR ROLE', title: 'Which job would you try?',
		back: ['start', 'Start'], next: ['exit-ticket', 'Go to exit ticket'], note: 'Based on real projects. The practice data are invented.'
	},
	'beach': {
		section: 'Careers', tag: 'COASTAL PLANNER / GHANA', title: 'Where is the sea getting closer?',
		back: ['careers', 'Choose a job'], next: ['shoreline', 'Check your decision'], progress: [1, 2], note: 'Ghana'
	},
	'shoreline': {
		section: 'Careers', tag: 'YOUR DECISION / COASTAL PLANNER', title: 'Start at beach A.',
		back: ['beach', 'Beach distances'], next: ['exit-ticket', 'Finish this job'], progress: [2, 2], note: 'Ghana'
	},
	'slope-site': {
		section: 'Careers', tag: 'GEOLOGIST / NORTHERN NORWAY', title: 'Meet the moving mountainside',
		back: ['careers', 'Choose a job'], next: ['radar', 'See how radar works'], progress: [1, 4], note: 'Photos by H. Bunkholt, NGU via NVE'
	},
	'radar': {
		section: 'Careers', tag: 'GEOLOGIST / SATELLITE RADAR', title: 'How can we spot millimetres of movement?',
		back: ['slope-site', 'Site photos'], next: ['readings', 'Compare the slopes'], progress: [2, 4], note: 'Distance change exaggerated'
	},
	'readings': {
		section: 'Careers', tag: 'GEOLOGIST / NORWAY', title: 'Which slope would you check first?',
		back: ['radar', 'How radar works'], next: ['slope-graph', 'Check your decision'], progress: [3, 4], note: 'Norway'
	},
	'slope-graph': {
		section: 'Careers', tag: 'YOUR DECISION / GEOLOGIST', title: 'Visit slope B first.',
		back: ['readings', 'Slope readings'], next: ['exit-ticket', 'Finish this job'], progress: [4, 4], note: 'Norway'
	},
	'habitat': {
		section: 'Careers', tag: 'ECOLOGIST / SURREY, UK', title: 'Which label needs a second look?',
		back: ['careers', 'Choose a job'], next: ['field-check', 'Check your decision'], progress: [1, 2], note: 'Surrey, UK'
	},
	'field-check': {
		section: 'Careers', tag: 'YOUR DECISION / ECOLOGIST', title: 'Recheck plot B.',
		back: ['habitat', 'Habitat records'], next: ['exit-ticket', 'Finish this job'], progress: [2, 2], note: 'Surrey, UK'
	},
	'exit-ticket': {
		section: 'Go further', tag: 'EXIT TICKET / ANY ACTIVITY', title: 'What can you tell from space?',
		back: ['start', 'Start'], next: ['resources', 'Explore more'], note: 'Return to any activity using the menu above.'
	},
	'resources': {
		section: 'Go further', tag: 'GO FURTHER / PICK YOUR NEXT QUESTION', title: 'Where will you look next?',
		back: ['exit-ticket', 'Exit ticket'], next: ['sources', 'Sources & credits'], note: 'Choose a resource to open in your browser.'
	},
	'sources': {
		section: 'Go further', tag: 'TRUE FUTURE / SOURCES & CREDITS', title: 'Where did the evidence come from?',
		back: ['resources', 'More activities'], next: ['start', 'Return to Start']
	},
	'teachers': {
		section: 'Start', tag: 'FOR TEACHERS / YEARS 9–10', title: 'Plan a satellite investigation',
		back: ['start', 'Start'], next: ['satellite-basics', 'Begin satellite basics'], note: 'Students can type in this tab or use paper.'
	}
} as const;

export function isStep(value: string): value is Step {
	return Object.hasOwn(screens, value);
}
