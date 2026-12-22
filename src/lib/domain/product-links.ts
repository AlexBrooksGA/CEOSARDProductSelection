// Stable public names. Catalogue IDs remain unchanged for saved selections and legacy links.
const slugs = new Map<string, string>([
	['alos2-palsar2-25m-scansar-nrb', 'alos-2-palsar-2-25m-scansar-nrb'],
	['alos2-palsar2-global-mosaics-rtc', 'alos-2-palsar-2-global-mosaics-rtc'],
	['catalyst-sentinel1-rtc', 'catalyst-sentinel-1-rtc'],
	['catalyst-spot5-hrg-2-5m', 'catalyst-spot-5-hrg-2-5m'],
	['aircas-l8-sr', 'aircas-landsat-8-surface-reflectance'],
	['aircas-l8-st', 'aircas-landsat-8-surface-temperature'],
	['landsat-c2-sr', 'landsat-collection-2-surface-reflectance'],
	['landsat-c2-st', 'landsat-collection-2-surface-temperature'],
	['landsat-c2-usard-sr', 'landsat-collection-2-us-ard-surface-reflectance'],
	['landsat-c2-usard-st', 'landsat-collection-2-us-ard-surface-temperature'],
	['novasar1-rtc', 'novasar-1-rtc'],
	['opera-rtc-sentinel1', 'opera-rtc-sentinel-1'],
	['risat1a-eos04-nrb', 'risat-1a-eos-04-nrb'],
	['risat1a-eos04-india-mosaic', 'risat-1a-eos-04-nrb-india-mosaic'],
	['ga-sentinel1-nrb', 'geoscience-australia-sentinel-1-nrb'],
	['opera-disp-sentinel1', 'opera-sentinel-1-surface-displacement'],
	['dea-sentinel1-rtc', 'digital-earth-africa-sentinel-1-rtc'],
	['sentinel2-level2a', 'sentinel-2-level-2a'],
	['radarsat1-nrb', 'radarsat-1-nrb'],
	['theos1-sr', 'theos-1-surface-reflectance']
]);
const ids = new Map([...slugs].map(([id, slug]) => [slug, id]));

export function productId(slug: string) {
	return ids.get(slug) ?? slug;
}

export function productPath(id: string) {
	return '/products/' + encodeURIComponent(slugs.get(id) ?? id);
}
