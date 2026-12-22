import type { Step } from './journey';
import { scene, type Scene } from './question';

/** The pictures to pick from, largest first. */
export const gallery: readonly { step: Step; place: string; tone: 'leaf' | 'sea' | ''; question: string; src: string }[] = [
	{ step: 'start', place: 'Kansas, USA', tone: 'leaf', question: 'What on Earth made this?', src: 'kansas-hero.webp' },
	{ step: 'ice', place: 'East Greenland', tone: 'sea', question: 'Could you count every piece of ice?', src: 'greenland.webp' },
	{ step: 'spot', place: 'Palaw, 2010 and 2026', tone: 'leaf', question: 'Did the forest come back?', src: 'palaw-pair.webp' },
	{ step: 'ship', place: 'Greenland Sea, in the dark', tone: 'sea', question: 'Can the ship get through?', src: 'ice-radar-small.webp' },
	{ step: 'slope-site', place: 'Manndalen, Norway', tone: '', question: 'Is this mountain moving?', src: 'manndalen.webp' }
];

/** Shorter puzzles that were jobs on the Careers page. */
export const puzzles: readonly (readonly [Step, string, string])[] = [
	['cloud', 'Was it cut, or was it cloud?', 'Forest monitoring analyst'],
	['beach', 'Where is the sea getting closer?', 'Coastal planner'],
	['habitat', 'Which label needs a second look?', 'Ecologist'],
	['satellite-basics', 'How does a satellite make an image?', 'How it works']
];

export type WonderStep = 'wonder' | 'wonder-ice' | 'wonder-forest' | 'wonder-ship' | 'wonder-mountain';
/** Every story ends with three questions it doesn't answer. */
export const wonders: Record<WonderStep, Scene & { questions: readonly [string, string, string] }> = {
	wonder: {
		questions: ['Were they always here?', 'Where does all the water come from?', 'What happens in the corners?'],
		src: 'kansas-hero.webp', small: 'kansas-hero-small.webp', width: 1720, height: 967, x: 860, y: 483, credit: 'Kansas · Sentinel-2, 14 July 2023'
	},
	'wonder-ice': {
		questions: ['Where is all the ice going?', 'How small is the smallest piece?', 'Does anything live under it?'],
		src: 'greenland.webp', small: 'greenland.webp', width: 1646, height: 1097, x: 980, y: 520, credit: 'East Greenland · Terra MODIS, 4 June 2024'
	},
	'wonder-forest': {
		questions: ['Did anybody plant it?', 'What lives there now?', 'Is it as good as the old forest?'],
		src: 'palaw-2026.webp', small: 'palaw-2026-small.webp', width: 2347, height: 1660, x: 1240, y: 760, credit: 'Palaw · Landsat 9, 2 February 2026'
	},
	'wonder-ship': {
		questions: ['Who tells ships where the ice is?', 'How thick is it?', 'Could you spot a whale from space?'],
		src: 'ice-radar.webp', small: 'ice-radar-small.webp', width: 1757, height: 1500, x: 1000, y: 800, credit: 'Greenland Sea · Sentinel-1C, 25 January 2026'
	},
	'wonder-mountain': {
		questions: ['When will it fall?', 'Does anyone live underneath?', 'What is pushing it?'],
		src: 'manndalen.webp', small: 'manndalen.webp', width: 1400, height: 1000, x: 760, y: 470, credit: 'Manndalen · Sentinel-2, 20 August 2023'
	}
};

/** The picture behind a question. One kept from a story keeps that story's picture. */
export const behind = (asked = '', about = asked): Scene => Object.values(wonders).find(({ questions }) => questions.includes(asked.trim())) ?? scene(about);
