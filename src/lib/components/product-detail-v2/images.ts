import type { MimMission } from '$lib/domain/mim';
import type { Product } from '$lib/domain/types';
import america from '../../../../assets/product-detail-v2/us-register.json';
import europe from '../../../../assets/product-detail-v2/eu-register.json';
import other from '../../../../assets/product-detail-v2/other-register.json';
import observations from '../../../../assets/product-detail-v2/observations.json';

const files = import.meta.glob<string>('../../../../assets/product-detail-v2/obs-*.{png,jpg,webp}', { eager: true, import: 'default', query: '?url' });
export const imageUrl = (file: string) => files['../../../../assets/product-detail-v2/' + file];
export const register = [...america, ...europe, ...other];
export type Observation = (typeof observations)[number];
export function sceneFor(id: string, mission?: string) {
	return observations.find(scene => scene.status === 'verified' && scene.productIds.includes(id)
		&& (!mission || scene.mission === mission) && imageUrl(scene.file));
}

// Restrict mission associations to the curated combinations in the audit.
// An instrument linked to the product in MIM alone does not identify its platform.
const payloads: Record<string, string[]> = {
	'Landsat 4': ['TM'], 'Landsat 5': ['TM'], 'Landsat 7': ['ETM+'],
	'Landsat 8': ['OLI', 'TIRS'], 'Landsat 9': ['OLI-2', 'TIRS-2'],
	'ISS': ['DESIS'], 'ALOS-2': ['PALSAR-2'], 'NovaSAR-1': ['S-band SAR'],
	'PROBA-V': ['VEGETATION'], 'EnMAP': ['HSI'], 'SPOT-5': ['HRG'],
	'RADARSAT-1': ['C-band SAR'], 'RISAT-1A EOS-04': ['C-band SAR'],
	'THEOS-1': ['TOP (MS)'], 'EarthDaily Constellation': ['VNIR/SWIR/TIR imaging payload'],
	'StriX Series': ['X-band SAR']
};

function sensors(key: string) {
	if (/^Sentinel-1[A-D]$/.test(key)) return ['C-SAR'];
	if (/^Sentinel-2[AB]$/.test(key)) return ['MSI'];
	if (/^RCM-[123]$/.test(key)) return ['C-band SAR'];
	return payloads[key] ?? [];
}

export function missionRows(product: Pick<Product, 'missions' | 'id' | 'instruments'>, missions: MimMission[]) {
	const remaining = new Set(missions);
	const rows = [...new Set(product.missions)].map(name => {
		const artwork = register.find(a => a.productIds.includes(product.id) && (a.key === name || a.aliases.some(alias => alias === name)));
		const mission = missions.find(m => m.mission_id === artwork?.mimId || m.acronym === name);
		if (mission) remaining.delete(mission);
		return { name, mission, artwork, sensors: artwork ? sensors(artwork.key).filter(s => product.instruments.includes(s)) : [] };
	});
	for (const mission of remaining) rows.push({
		name: mission.acronym ?? mission.full_name ?? 'Mission ' + mission.mission_id,
		mission, artwork: undefined, sensors: []
	});
	return rows;
}
