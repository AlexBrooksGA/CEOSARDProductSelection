/** A framework references reusable case IDs. An empty ID list is an explicit discovery gap. */
export const cases = {
	mangrove: {
		name: 'Coastal mangrove change',
		variable: 'Mangrove water and canopy extent',
		check: 'Match tidal stage and season between dates. Separate a moving waterline from a persistent canopy change.',
		example: 'Compare two low-tide images, then check whether the same canopy edge moves at high tide.',
		action: 'Pair a cloud-masked reflectance scene with radar backscatter near the same tide. Check registration before comparing edges.'
	},
	wetland: {
		name: 'Seasonal wetland flooding over 20 years',
		variable: 'Seasonal water extent · 20 years',
		check:
			'Count usable wet and dry observations by year at your site. An annual mosaic blends dates and cannot resolve both seasons. Sentinel-1 displacement measures motion, not backscatter.',
		example: 'Make a year-by-season table. Mark cloudy or missing dates as unknown rather than dry.',
		action:
			'Check the Landsat Collection 2 archive first. Test Sentinel-1 backscatter for overlapping years where available. Verify gaps and sensor changes before combining. No site coverage is guaranteed.'
	},
	forest: {
		name: 'Forest loss or recovery',
		variable: 'Forest canopy extent',
		check: 'Compare like seasons, mask cloud and shadow and harmonise bands. A change in canopy signal alone cannot establish its cause.',
		example: 'Require 10 m instead of 30 m. Sentinel-2 Level-2A meets the spatial limit while Landsat Collection 2 Surface Reflectance moves outside it.',
		action:
			'Build comparable seasonal composites. Validate mapped loss and recovery with independent samples and investigate fire or harvesting records separately.'
	},
	aquatic: {
		name: 'Coastal water quality',
		variable: 'Water colour and turbidity',
		check:
			'Aquatic Reflectance is an input. A turbidity or chlorophyll estimate also needs a locally validated retrieval. Land reflectance is not a verified equivalent.',
		example: 'Match water samples to overpass times and test the retrieval across clear and sediment-rich water.',
		action: 'Look for water-specific atmospheric correction, glint and adjacency flags, retrieval uncertainty and in situ validation.'
	}
};
export type CaseId = keyof typeof cases;
export const sources = {
	'Norwegian Space Agency · Chair priorities': 'https://no.linkedin.com/pulse/norge-overtar-formannskapet-i-ceos-norwegian-space-agency-5cwie',
	'CEOS-ARD Strategy · Pillar 3, task 2026-0039 and water annex': 'https://docs.google.com/document/d/1013SY10nNC8287sr_5ldsqJgh750GbW7HDJqpr44CKI',
	'Ramsar · Wetland observations': 'https://ramsar.org/sites/default/files/documents/library/rtr10_earth_observation_e.pdf',
	'CEOS Analysis Ready Data · Specifications': 'https://ceos.org/ard/'
};
export type Framework = {
	version: string;
	priorities: Record<string, { label: string; title: string; check: string; topics: Record<string, [string, CaseId[]]> }>;
};
export const chair: Framework = {
	version: '2027.1',
	priorities: {
		blue: {
			label: 'True Blue',
			title: 'Oceans, coasts and polar regions',
			check: 'Start with inundation and tide height.',
			topics: {
				coasts: ['Coasts and estuaries', ['mangrove', 'wetland', 'aquatic']],
				ocean: ['Oceans', []],
				ice: ['Polar regions and sea ice', []],
				quality: ['Aquatic water quality', ['aquatic']]
			}
		},
		green: {
			label: 'True Green',
			title: 'Forests, land and biodiversity',
			check: 'Start with vegetation extent and habitat fragmentation.',
			topics: {
				conservation: ['Ecosystem conservation', ['mangrove', 'forest', 'wetland']],
				forest: ['Forests and carbon', ['forest']],
				land: ['Land-use change', ['forest', 'mangrove']],
				farms: ['Agriculture', []],
				degradation: ['Land degradation', []]
			}
		}
	}
};
export const topics = Object.assign({}, ...Object.values(chair.priorities).map((p) => p.topics)) as Record<string, [string, CaseId[]]>;
