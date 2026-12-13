import type { Key, Method, Study } from '$lib/domain/pilot';
import { chair } from '$lib/domain/chair';

// Source files, attribution and usage terms are recorded in docs/purpose-journey/SATELLITE-IMAGERY.md.
export const scenes = {
	coast: {
		place: 'Palaw, Myanmar',
		sensor: 'Landsat 9',
		year: '2026',
		note: '',
		source: 'a-global-rebound-for-mangroves',
		credit: 'Michala Garrison · USGS Landsat'
	},
	blue: {
		place: 'Little Bahama Bank',
		sensor: 'Sentinel-2',
		year: '2022',
		note: '',
		source: 'carbonate-swirls-spin-from-the-bahamas-150612',
		credit: 'Joshua Stevens · Contains modified Copernicus Sentinel data (2022) processed by ESA'
	},
	green: {
		place: 'Mamoré River, Bolivia',
		sensor: 'Landsat 8',
		year: '2014',
		note: '',
		source: 'meandering-in-the-amazon-84833',
		credit: 'Jesse Allen · USGS Landsat'
	},
	coasts: {
		place: 'Rupert Bay, Canada',
		sensor: 'Landsat 8',
		year: '2016',
		note: '',
		source: 'some-tea-with-your-river-88843',
		credit: 'Joshua Stevens · USGS Landsat'
	},
	ocean: {
		place: 'Great Barrier Reef, Australia',
		sensor: 'Landsat 8',
		year: '2020',
		note: '',
		source: 'the-great-barrier-reef-through-time-149724',
		credit: 'Lauren Dauphin · USGS Landsat'
	},
	ice: {
		place: 'East Greenland',
		sensor: 'Terra MODIS',
		year: '2024',
		note: '',
		source: 'sea-ice-takes-a-spin-down-the-coast-152917',
		credit: 'Wanmei Liang · NASA EOSDIS LANCE and GIBS/Worldview'
	},
	quality: {
		place: 'Lake Erie',
		sensor: 'Landsat 9',
		year: '2024',
		note: '',
		source: 'lake-erie-blooms-153282',
		credit: 'Wanmei Liang · USGS Landsat'
	},
	conservation: {
		place: 'Maniqui River, Bolivia',
		sensor: 'Landsat 8',
		year: '2013',
		note: 'False colour',
		source: 'a-shape-shifting-river-in-bolivia-89266',
		credit: 'Jesse Allen · USGS Landsat'
	},
	woodland: {
		place: 'Juruá River, Brazil',
		sensor: 'Landsat 8',
		year: '2019',
		note: '',
		source: 'the-many-meanders-of-the-jurua-145819',
		credit: 'Lauren Dauphin · USGS Landsat'
	},
	land: {
		place: 'Wadi As-Sirhan, Saudi Arabia',
		sensor: 'Landsat 7',
		year: '2012',
		note: 'False colour',
		source: 'crop-circles-in-the-desert-77900',
		credit: 'Robert Simmon and Jesse Allen · USGS Landsat'
	},
	farms: {
		place: 'Kansas, USA',
		sensor: 'Terra ASTER',
		year: '2001',
		note: 'Processed colour',
		source: 'crop-circles-in-kansas-5772',
		credit: 'NASA/GSFC/METI/ERSDAC/JAROS and US/Japan ASTER Science Team · ASTER'
	},
	degradation: {
		place: 'Aral Sea',
		sensor: 'Terra MODIS',
		year: '2014',
		note: '',
		source: 'the-aral-sea-loses-its-eastern-lobe-84437',
		credit: 'Jesse Allen · NASA LAADS'
	},
	mangrove: {
		place: 'Sundarbans',
		sensor: 'Landsat 7',
		year: '1999–2000',
		note: 'Mosaic',
		source: 'sundarbans-bangladesh-7028',
		credit: 'Jesse Allen · University of Maryland Global Land Cover Facility'
	},
	wetland: {
		place: 'Yukon Delta, Alaska',
		sensor: 'Landsat 8',
		year: '2021',
		note: 'False-colour land',
		source: 'yukon-kuskokwim-in-colorful-transition-148464',
		credit: 'Joshua Stevens · USGS Landsat'
	},
	forest: {
		place: 'Washington, USA',
		sensor: 'Landsat 5',
		year: '2010',
		note: 'False colour',
		source: 'logging-and-regrowth-in-washington-state-51257',
		credit: 'Robert Simmon · Landsat Project Science Office'
	},
	aquatic: {
		place: 'Moreton Bay, Australia',
		sensor: 'Landsat 8',
		year: '2015',
		note: '',
		source: 'plume-in-moreton-bay-australia-85828',
		credit: 'Jesse Allen · USGS Landsat'
	},
	water: {
		place: 'Kimberley coast, Australia',
		sensor: 'Landsat 8',
		year: '2024',
		note: '',
		source: 'turbulent-beauty-along-the-kimberley-coast-152933',
		credit: 'Lauren Dauphin · USGS Landsat'
	},
	canopy: {
		place: 'Gulf of Carpentaria',
		sensor: 'Landsat 8',
		year: '2014',
		note: '',
		source: 'dying-mangroves-on-the-australian-coast-88459',
		credit: 'Joshua Stevens · USGS Landsat'
	},
	both: {
		place: 'Roebuck Bay, Australia',
		sensor: 'Landsat 9',
		year: '2026',
		note: '',
		source: 'bountiful-roebuck-bay',
		credit: 'Lauren Dauphin · USGS Landsat'
	},
	bloom: {
		place: 'Baltic Sea',
		sensor: 'Landsat 9',
		year: '2025',
		note: '',
		source: 'brilliant-bloom-in-the-baltic-sea-154581',
		credit: 'Michala Garrison · USGS Landsat'
	}
} as const;

export type Scene = keyof typeof scenes;

// Rotation happens only on a new interaction. Each tab starts at a random
// position and walks the whole theme before revisiting a photo.
export const themeScenes: Record<string, readonly Scene[]> = {
	blue: ['blue', 'ice', 'ocean', 'coasts', 'quality', 'water', 'aquatic', 'wetland', 'bloom', 'both'],
	green: ['green', 'farms', 'woodland', 'land', 'conservation', 'degradation', 'forest', 'canopy', 'mangrove']
};
const nextIndex = new Map<string, number>();
export function nextThemeScene(id: string): Scene {
	const photos = themeScenes[id]!;
	const index = nextIndex.get(id) ?? Math.floor(Math.random() * photos.length);
	nextIndex.set(id, (index + 1) % photos.length);
	return photos[index]!;
}

// A topic and a study can have the same ID but illustrate different scales.
const choices: Partial<Record<Key, Record<string, Scene>>> = {
	priority: { blue: 'blue', green: 'green' },
	topic: {
		coasts: 'coasts',
		ocean: 'ocean',
		ice: 'ice',
		quality: 'quality',
		conservation: 'conservation',
		forest: 'woodland',
		land: 'land',
		farms: 'farms',
		degradation: 'degradation'
	},
	subject: { mangrove: 'mangrove', wetland: 'wetland', forest: 'forest', aquatic: 'aquatic' },
	focus: { water: 'water', canopy: 'canopy', both: 'both' },
	task: { map: 'coasts', monitor: 'wetland', detect: 'forest', measure: 'bloom', combine: 'ocean' }
};
export function sceneForOption(method: Method, key: Key, id: string) {
	// When the environment is known, usage and technical questions stay on that landscape.
	if (key === 'task' && method !== 'task') return;
	return choices[key]?.[id];
}
export function selectedScene(method: Method, study: Study): Scene {
	const { priority, topic, subject, focus, task } = study;
	if (method === 'env') {
		const area = chair.priorities[priority ?? ''];
		if (!area) return 'coast';
		const branch = area.topics[topic ?? ''];
		if (!branch) return sceneForOption(method, 'priority', priority!) ?? 'coast';
		if (!subject || !branch[1].includes(subject)) return sceneForOption(method, 'topic', topic!) ?? 'coast';
	}
	if (subject === 'mangrove' && focus) return sceneForOption(method, 'focus', focus) ?? 'mangrove';
	if (subject) return sceneForOption(method, 'subject', subject) ?? 'coast';
	return sceneForOption(method, 'task', task ?? '') ?? 'coast';
}
