import type { Product } from '$lib/domain/types';
import type { CqasReport } from '$lib/domain/cqas';
import { compactFact, type Fact } from '$lib/domain/facts';

// Keep unfamiliar wording and qualifications intact when splitting a value over two lines.
export function headline(fact: Fact) {
	const compact = compactFact(fact).value;
	if (!compact || fact.mim || compact.length >= 34) return { value: fact.value, detail: null };
	switch (fact.value) {
		case '16 days per mission': return { value: '16 days', detail: 'Per mission' };
		case '30 m product grid': return { value: compact, detail: 'Product grid' };
		case 'Global scene archive from 1982. Availability varies by sensor and scene.':
			return { value: compact, detail: 'Varies by sensor and scene' };
		case 'Global scene-based Collection 2': return { value: compact, detail: 'Scene-based' };
		default: return { value: compact, detail: compact === fact.value ? null : fact.value };
	}
}

export function readingProgress(starts: number[], line: number, atEnd: boolean, bottom: number) {
	const last = starts.length - 1;
	if (atEnd) return { index: last, fraction: 1 };
	let index = 0;
	while (index < last && starts[index + 1]! <= line) index++;
	const start = starts[index]!;
	const distance = Math.max(1, (starts[index + 1] ?? bottom) - start);
	return { index, fraction: Math.min(1, Math.max(0, (line - start) / distance)) };
}

// Explicit matches only. Changed source wording must be reviewed before formatting again.
const reflectance = {
	bands: 'Surface reflectance science bands',
	wording: 'Surface reflectance is unitless. For valid science pixels, multiply the stored value by 0.0000275 and subtract 0.2. Exclude fill first.',
	scale: '0.0000275', offset: '−0.2',
	source: 'https://www.usgs.gov/faqs/how-do-i-use-a-scale-factor-landsat-level-2-science-products'
};
export function conversion(product: Pick<Product, 'id' | 'measurement_detail'>) {
	return product.id === 'landsat-c2-sr' && product.measurement_detail === reflectance.wording ? reflectance : null;
}

export function reportSpecification(pfs: CqasReport['pfs']) {
	const { short_name: code, version } = pfs;
	if ((code === 'SR' && version === '5.0.2') || (code === 'ST' && version === '6.0.0')) {
		return { label: pfs.name + ' PFS v' + version, href: `https://ceos.org/ard/files/PFS/${code}/v${version}/CEOS-ARD-PFS-${code}-v${version}.pdf` };
	}
	// Individual radar versions are listed within the combined SAR PFS.
	if (['NRB:5.6.0', 'POL:3.6.0', 'InSAR:2.0.0'].includes(code + ':' + version)) {
		return { label: 'Combined SAR PFS', href: 'https://ceos.org/ard/files/PFS/SAR/v1.3.1/CEOS-ARD_PFS_SAR_v1.3.1.pdf' };
	}
	return { label: 'CEOS-ARD specifications', href: 'https://ceos.org/ard/' };
}
