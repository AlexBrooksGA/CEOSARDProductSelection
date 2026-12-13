import { chair, topics, type CaseId } from './chair';
import type { PresentedResult } from './presentation';
import type { Product } from './types';

// Pilot rules v1. These describe measurement inputs, never a validated site or finished map.
const modes = {
	optical: 'Surface reflectance for mapping vegetation or land cover. Check bands, clouds, shadows and season.',
	scene: 'Individual optical scenes or radar backscatter for comparing dates. Annual mosaics and multi-day composites cannot resolve a particular event.',
	canopy: 'Use individual reflectance and radar scenes to compare mangrove canopy and flooding at similar tides. Composites can mix tidal stages.',
	cover: 'Reflectance and annual radar mosaics for broad cover mapping. A mosaic can hide changes within a year.',
	water: 'Only Aquatic Reflectance qualifies. Land surface reflectance is not an equivalent water measurement.',
	marine: 'Radar backscatter for exploring surface texture. Check offshore acquisition, wind, incidence angle and ocean masking before use.',
	ice: 'Radar backscatter for ice boundaries and possible open water. Check polar coverage, wind and ice type.',
	snow: 'Optical scenes for sunlit snow and ice. Check the footprint, cloud and snow masks, and the solar angle.',
	heat: 'Surface temperature for thermal patterns. Check overpass time and cloud masking. Temperature alone cannot establish the cause of stress.',
	motion: 'Interferometric displacement for ground movement. Verify coherence and viewing geometry. Displacement cannot map open water.'
};
type Mode = keyof typeof modes;
interface Application {
	id: string;
	name: string;
	mode: Mode;
	subject?: CaseId;
}
interface Definition {
	description: string;
	check: string;
	apps: Application[];
}
function app(id: string, name: string, mode: Mode, subject?: CaseId): Application {
	return { id, name, mode, subject };
}
const definitions: Record<string, Definition> = {
	coasts: {
		description: 'Shorelines, tidal wetlands and mangrove change',
		check: 'Compare dates at a similar tidal stage. Separate a moving waterline from lasting changes in vegetation.',
		apps: [
			app('mangroves', 'Mangroves', 'canopy', 'mangrove'),
			app('flood', 'Wetland flooding', 'scene', 'wetland'),
			app('shore', 'Shorelines', 'optical'),
			app('colour', 'Water quality', 'water', 'aquatic')
		]
	},
	ocean: {
		description: 'Ocean surface patterns and water colour',
		check: 'Offshore coverage is unconfirmed. The catalogue has no verified ship traffic or sea level product.',
		apps: [app('surface', 'Surface roughness', 'marine'), app('colour', 'Water colour', 'water')]
	},
	ice: {
		description: 'Sea ice boundaries, snow and exposed land',
		check: 'Confirm acquisition at your latitude and time of year. These inputs do not provide ice thickness or a safe navigation route.',
		apps: [app('edge', 'Sea ice edges', 'ice'), app('snow', 'Snow cover', 'snow')]
	},
	quality: {
		description: 'Turbidity, sediment and algal blooms',
		check: 'Check atmospheric correction, glint and shoreline effects. A water quality estimate needs a locally validated retrieval and field samples.',
		apps: [app('turbidity', 'Turbidity', 'water', 'aquatic'), app('blooms', 'Algal blooms', 'water', 'aquatic')]
	},
	conservation: {
		description: 'Habitats, wetlands and ecosystem condition',
		check: 'Habitat extent can change without a corresponding change in species abundance. Check your interpretation against field observations.',
		apps: [
			app('habitat', 'Habitat extent', 'cover'),
			app('mangroves', 'Mangroves', 'canopy', 'mangrove'),
			app('wetlands', 'Wetlands', 'scene', 'wetland'),
			app('vegetation', 'Vegetation condition', 'optical', 'forest')
		]
	},
	forest: {
		description: 'Forest cover, disturbance and recovery',
		check: 'Compare like seasons and confirm changes independently. Canopy change alone cannot establish the cause of loss or quantify carbon stocks.',
		apps: [
			app('loss', 'Forest loss', 'scene', 'forest'),
			app('recovery', 'Recovery', 'optical', 'forest'),
			app('cover', 'Forest cover', 'cover', 'forest')
		]
	},
	land: {
		description: 'Urban expansion and landscape transformation',
		check: 'Compare consistent classifications and check for seasonal changes. Ground movement is distinct from a change of land use.',
		apps: [app('urban', 'Urban expansion', 'optical'), app('clearing', 'Land clearing', 'scene', 'forest'), app('movement', 'Ground movement', 'motion')]
	},
	farms: {
		description: 'Crop condition, flooding and heat stress',
		check: 'Match observations to crop stage and field size. Confirm crop type and validate any productivity estimate locally.',
		apps: [app('crops', 'Crop condition', 'optical'), app('heat', 'Heat stress', 'heat'), app('flood', 'Field flooding', 'scene')]
	},
	degradation: {
		description: 'Declining vegetation and exposed soil',
		check: 'Check seasonal rainfall, soil type and management history before attributing a change to degradation.',
		apps: [app('decline', 'Vegetation decline', 'optical'), app('soil', 'Exposed soil', 'cover'), app('heat', 'Surface heating', 'heat')]
	}
};

export const collectionFor = (id?: string) => {
	if (!id || !Object.hasOwn(definitions, id)) return;
	const priority = Object.keys(chair.priorities).find((key) => Object.hasOwn(chair.priorities[key]!.topics, id));
	if (!priority) return;
	return { id, priority, title: topics[id]![0], theme: chair.priorities[priority]!.label, ...definitions[id]! };
};
export type Collection = NonNullable<ReturnType<typeof collectionFor>>;
export const entryStage = (key?: string) => key === 'themes' || key === 'blue' || key === 'green';
export function application(c: Collection, id?: string) {
	return c.apps.find((a) => a.id === id);
}
function approaches(c: Collection, id?: string) {
	const a = application(c, id);
	return a ? [a.mode] : [...new Set(c.apps.map((x) => x.mode))];
}
export function rationale(c: Collection, id?: string) {
	const result = approaches(c, id).map((mode) => modes[mode]);
	if (id === 'blooms') result.push('Water colour alone cannot identify a harmful species.');
	if (id === 'turbidity') result.push('Test the relationship between reflectance and measured turbidity across several sediment loads.');
	return result;
}
// Lead with a small cross-section of systematic optical and radar archives where available.
// Only changes unranked browsing. Preferences and required groups retain the core order.
export function collectionOrder(items: PresentedResult[], c: Collection) {
	const examples =
		c.id === 'ice'
			? ['ga-sentinel1-nrb', 'landsat-c2-sr', 'sentinel2-level2a']
			: ['landsat-c2-sr', 'opera-rtc-sentinel1', 'sentinel2-level2a', 'landsat-c2-st'];
	const first = examples.flatMap((id) => items.filter((i) => i.result.product.id === id));
	return [...first, ...items.filter((i) => !examples.includes(i.result.product.id))];
}
const mosaics = new Set(['alos2-palsar2-global-mosaics-rtc', 'risat1a-eos04-india-mosaic']);
// Narrow marine searches to records without a stated land-only service area.
// These are records to investigate. Nothing in the metadata verifies offshore acquisitions.
const offshore = new Set(['alos2-palsar2-25m-scansar-nrb', 'catalyst-sentinel1-rtc', 'novasar1-rtc', 'risat1a-eos04-nrb', 'synspective-strix-nrb']);
const polarOptical = new Set(['landsat-c2-sr', 'sentinel2-level2a', 'landsat-c2-usard-sr', 'aircas-l8-sr']);
function includes(mode: Mode, p: Product) {
	const optical = p.product_family === 'Surface Reflectance';
	const mosaic = mosaics.has(p.id);
	const radar = p.product_family === 'Synthetic Aperture Radar' && (p.pfs_type === 'NRB' || p.pfs_type === 'SAR-NRB');
	switch (mode) {
		case 'optical':
			return optical;
		case 'cover':
			return optical || (radar && mosaic);
		case 'canopy':
		case 'scene':
			return (optical && p.id !== 'proba-v-l3-toc') || (radar && !mosaic);
		case 'water':
			return p.product_family === 'Aquatic Reflectance';
		case 'heat':
			return p.product_family === 'Surface Temperature';
		case 'motion':
			return p.pfs_type === 'SAR-INSAR';
		case 'marine':
			return radar && offshore.has(p.id);
		case 'ice':
			return radar && ['alos2-palsar2-25m-scansar-nrb', 'catalyst-sentinel1-rtc', 'ga-sentinel1-nrb', 'synspective-strix-nrb'].includes(p.id);
		case 'snow':
			return optical && polarOptical.has(p.id);
	}
}
export function candidates(products: Product[], c: Collection, id?: string) {
	const modes = approaches(c, id);
	return products.filter((p) => modes.some((mode) => includes(mode, p)));
}
