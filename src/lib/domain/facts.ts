/**
 * Consistent, labelled product facts for summaries, details and comparison.
 * The same fact always carries the same label, unit, basis and missing-state wording.
 * Presentation only: nothing here feeds matching.
 */
import { missionEnded, type MimSummary } from './mim';
import { formatG } from './text';
import type { Product, ProvenanceRow } from './types';

export const MIM_SOURCE_TYPE = 'MIM API product';

export function isMimRecord(product: Pick<Product, 'source_type'>): boolean {
	return product.source_type.toLowerCase().startsWith('mim api');
}

export type MissingKind = 'not-established' | 'not-found-in-checked-sources' | 'not-reported-by-mim' | 'not-applicable';

export interface Fact {
	label: string;
	/** Display text, or null when the value is missing. */
	value: string | null;
	/** Plain-language basis, e.g. "Product-level value". */
	basis?: string | null;
	note?: string | null;
	missing?: { kind: MissingKind; text: string } | null;
	/** True when the value is shown for context only and is never used for matching. */
	displayOnly?: boolean;
	/** True when the value comes from the CEOS MIM database (shown with a purple asterisk). */
	mim?: boolean;
}

/** Use a MIM value only where the curated record has none; the curated value always wins. */
export function withMimFill(fact: Fact, fill: { value: string; basis: string } | null): Fact {
	if (fact.value || !fill) return fact;
	return { ...fact, value: fill.value, basis: fill.basis, note: null, missing: null, mim: true };
}

const BASIS_LABELS: Record<string, string> = {
	product: 'Product-level value',
	mission: 'Mission-level value',
	constellation: 'Constellation-level value',
	instrument: 'Instrument-level value',
	output_product: 'Product output encoding',
	source_instrument: 'Source-instrument value',
	unknown: 'Basis not established'
};

export function basisLabel(basis: string | null | undefined): string | null {
	if (!basis) return null;
	return BASIS_LABELS[basis] ?? basis;
}

/**
 * Missing-state wording. A research-log row marked `not_found` means sources were checked
 * and no value was located; an unexplained null is "not established in this catalogue".
 */
export function missingState(product: Product, field: string, provenance?: Record<string, ProvenanceRow>): { kind: MissingKind; text: string } {
	if (isMimRecord(product)) return { kind: 'not-reported-by-mim', text: 'Not reported in the MIM record' };
	const row = provenance?.[field];
	if (row && row.confidence === 'not_found') {
		return { kind: 'not-found-in-checked-sources', text: `Not found in the sources checked (catalogue checked ${row.date_checked})` };
	}
	return { kind: 'not-established', text: 'Not established in this catalogue' };
}

function text(value: unknown): string | null {
	if (value === null || value === undefined || value === '' || value === 'Unknown') return null;
	return String(value);
}

export function spatialFact(product: Product, provenance?: Record<string, ProvenanceRow>): Fact {
	if (product.spatial_resolution_m !== null || product.spatial_resolution_display) {
		const value = product.spatial_resolution_display ?? `${formatG(product.spatial_resolution_m!)} m`;
		const options = product.spatial_resolution_options_m.length > 1 ? `Variants: ${product.spatial_resolution_options_m.map((v) => `${formatG(v)} m`).join(', ')}` : null;
		return { label: 'Spatial resolution', value, basis: basisLabel(product.spatial_resolution_basis), note: options, displayOnly: product.spatial_resolution_m === null, mim: product.spatial_resolution_basis === 'instrument' && provenance?.spatial_resolution_display?.source_url?.startsWith('https://ceos-capabilities.org/api/') };
	}
	if (product.instrument_spatial_resolution_best_m !== null && product.instrument_spatial_resolution_display) {
		return {
			label: 'Finest instrument resolution',
			value: product.instrument_spatial_resolution_display,
			basis: 'Instrument-level value — display fallback',
			note: 'Shown because the product record reports no product-level resolution. Not used for product matching.',
			displayOnly: true
		};
	}
	const options = product.spatial_resolution_options_m.length ? `Variants: ${product.spatial_resolution_options_m.map((v) => `${formatG(v)} m`).join(', ')} (no single product value)` : null;
	return { label: 'Spatial resolution', value: null, note: options, missing: missingState(product, 'spatial_resolution_m', provenance) };
}

export function instrumentResolutionFact(product: Product): Fact {
	return {
		label: 'Finest reported instrument resolution',
		value: text(product.instrument_spatial_resolution_display),
		note: product.instrument_resolution_note,
		basis: product.instrument_spatial_resolution_display ? 'Instrument-level value (not product resolution)' : null,
		displayOnly: true,
		missing: product.instrument_spatial_resolution_display ? null : { kind: 'not-established', text: isMimRecord(product) ? 'Not reported in the MIM record' : 'Not recorded for this curated record' }
	};
}

export function revisitFact(product: Product, provenance?: Record<string, ProvenanceRow>): Fact {
	const value = product.revisit_display ?? (product.revisit_days !== null ? `${formatG(product.revisit_days)} days` : null);
	return {
		label: 'Nominal revisit',
		displayOnly: Boolean(value && product.revisit_days === null),
		mim: provenance?.nominal_revisit_display?.source_url?.startsWith('https://ceos-capabilities.org/api/'),
		value,
		basis: value ? basisLabel(product.revisit_basis) : null,
		missing: value ? null : missingState(product, 'nominal_revisit_days', provenance)
	};
}

export function observationPeriodFact(product: Product, summary?: MimSummary | null): Fact {
	const label = 'Observation record period';
	if (product.archive_period) return { label, value: product.archive_period, basis: 'Product archive' };

	// Use only the linked missions. A planned retirement date cannot bound the archive.
	const spans = summary?.missions.flatMap((mission) => {
		if (!mission.launch_date) return [];
		const launch = mission.launch_date.slice(0, 4);
		const end = missionEnded(mission) && mission.eol_date ? mission.eol_date.slice(0, 4) : null;
		const name = summary?.missions.length === 1 ? '' : (mission.acronym ?? 'Mission ' + mission.mission_id) + ' ';
		return [name + (end ? launch + '–' + end : 'launched ' + launch)];
	});
	if (spans?.length) {
		return {
			label,
			value: 'Mission dates only · ' + [...new Set(spans)].join(', '),
			basis: 'Check the provider archive for observation dates.',
			mim: true,
			displayOnly: true
		};
	}
	return { label, value: null, missing: { kind: 'not-established', text: 'Check the provider archive' } };
}

export function coverageFact(product: Product, provenance?: Record<string, ProvenanceRow>): Fact {
	const category = text(product.geographic_coverage);
	const detail = text(product.geographic_coverage_display);
	return {
		label: 'Reported coverage',
		value: category ? (detail?.startsWith(category) ? detail : detail && detail !== category ? `${category} — ${detail}` : category) : detail,
		basis: category || detail ? basisLabel(product.coverage_basis) : null,
		missing: category || detail ? null : missingState(product, 'geographic_coverage', provenance)
	};
}

/** Prototype precedence: radiometric bit depth, else output storage, else bit-depth note. */
export function bitDepthFact(product: Product, provenance?: Record<string, ProvenanceRow>): Fact {
	if (product.radiometric_bit_depth !== null) {
		return { label: 'Radiometric bit depth', value: product.radiometric_bit_depth_display ?? `${product.radiometric_bit_depth}-bit`, basis: basisLabel(product.bit_depth_basis) };
	}
	if (product.output_storage_display || product.output_storage_bit_depth !== null) {
		return {
			label: 'Output storage',
			value: product.output_storage_display ?? `${product.output_storage_bit_depth}-bit`,
			note: 'File encoding, not radiometric resolution or quality.',
			basis: basisLabel(product.bit_depth_basis)
		};
	}
	if (product.radiometric_bit_depth_display) {
		return { label: 'Radiometric bit depth note', value: product.radiometric_bit_depth_display };
	}
	return { label: 'Radiometric bit depth', value: null, missing: missingState(product, 'radiometric_bit_depth', provenance) };
}

export function radiometricBitDepthFact(product: Product, provenance?: Record<string, ProvenanceRow>): Fact {
	const value = product.radiometric_bit_depth !== null ? `${product.radiometric_bit_depth}-bit` : null;
	return {
		label: 'Radiometric bit depth',
		value,
		note: value && product.bit_depth_basis !== 'output_product' ? product.radiometric_bit_depth_display : null,
		basis: value ? basisLabel(product.bit_depth_basis) : null,
		missing: value ? null : missingState(product, 'radiometric_bit_depth', provenance)
	};
}

export function outputEncodingFact(product: Product, provenance?: Record<string, ProvenanceRow>): Fact {
	const parts = [product.output_storage_display ?? (product.output_storage_bit_depth !== null ? `${product.output_storage_bit_depth}-bit` : null), product.output_data_type].filter(Boolean);
	return {
		label: 'Output encoding',
		value: parts.length ? parts.join(' · ') : null,
		note: parts.length ? 'Storage encoding, not radiometric quality.' : null,
		missing: parts.length ? null : missingState(product, 'output_storage_bit_depth', provenance)
	};
}

export function textFact(product: Product, label: string, field: keyof Product, provenance?: Record<string, ProvenanceRow>): Fact {
	const value = text(product[field]);
	return { label, value, missing: value ? null : missingState(product, field, provenance) };
}

export function listFact(product: Product, label: string, field: 'missions' | 'instruments'): Fact {
	const list = product[field];
	const value = list.length ? list.join(', ') : null;
	return { label, value, missing: value ? null : missingState(product, field) };
}

export function missionText(product: Product): string | null {
	if (isMimRecord(product)) return null;
	return product.mission_name || (product.missions.length ? product.missions.join(', ') : null);
}

/** Accuracy/uncertainty evidence with metric, value, unit and source kind kept together. */
export interface QualityEvidence {
	kind: 'geometric' | 'radiometric';
	label: string;
	reported: boolean;
	display: string | null;
	metric: string | null;
	value: number | null;
	unit: string | null;
	sourceTitle: string | null;
	sourceUrl: string | null;
	/** Plain-language source kind; never implies independent validation without evidence. */
	sourceKind: string | null;
	dateChecked: string | null;
	missing: { kind: MissingKind; text: string } | null;
}

const EVIDENCE_KIND: Record<string, string> = {
	provider_product_documentation: 'Provider documentation (provider-reported specification or claim; validation method not established)',
	approved_review_document: 'CEOS-ARD review document',
	peer_review_summary: 'CEOS WGCV peer-review outcome',
	official_ceos_register: 'CEOS-ARD register',
	mission_instrument_documentation: 'Mission or instrument documentation',
	other_authoritative_source: 'Other authoritative source'
};

export function evidenceKindLabel(level: string | null | undefined): string | null {
	if (!level) return null;
	return EVIDENCE_KIND[level] ?? level.replaceAll('_', ' ');
}

export function qualityEvidence(product: Product, kind: 'geometric' | 'radiometric', provenance?: Record<string, ProvenanceRow>): QualityEvidence {
	const prefix = kind === 'geometric' ? 'geometric_accuracy' : 'radiometric_accuracy';
	const display = product[`${prefix}_display` as keyof Product] as string | null;
	const row = provenance?.[`${prefix}_display`];
	const reported = Boolean(display);
	return {
		kind,
		label: kind === 'geometric' ? 'Geometric accuracy / uncertainty' : 'Radiometric accuracy / uncertainty',
		reported,
		display,
		metric: product[`${prefix}_metric` as keyof Product] as string | null,
		value: product[`${prefix}_value` as keyof Product] as number | null,
		unit: product[`${prefix}_unit` as keyof Product] as string | null,
		sourceTitle: reported && row ? row.source_title : null,
		sourceUrl: reported && row ? row.source_url : null,
		sourceKind: reported ? (row ? evidenceKindLabel(row.evidence_level) : isMimRecord(product) ? 'MIM record' : null) : null,
		dateChecked: row ? row.date_checked : null,
		missing: reported ? null : missingState(product, `${prefix}_display`, provenance)
	};
}

export function qualitySummary(product: Product): string {
	const geometric = Boolean(product.geometric_accuracy_display);
	const radiometric = Boolean(product.radiometric_accuracy_display);
	if (geometric && radiometric) return 'Geometric and radiometric values reported';
	if (geometric) return 'Geometric value reported; radiometric not established';
	if (radiometric) return 'Radiometric value reported; geometric not established';
	return 'No accuracy or uncertainty values established';
}

/** Assessment label shown on summaries; colour is always paired with this text. */
export function assessmentLabel(product: Product): { text: string; tone: 'assessed' | 'progress' | 'neutral' } {
	if (product.ceos_ard_verified) return { text: 'CEOS-ARD assessed', tone: 'assessed' };
	if (product.ceos_ard_status === 'Assessment in progress') return { text: 'Assessment in progress', tone: 'progress' };
	return { text: product.ceos_ard_status || 'Status unknown', tone: 'neutral' };
}

export function sourceLabel(sourceType: string): string {
	return (
		{
			curated_ceos_ard: 'Curated CEOS-ARD record',
			'MIM API candidate': 'MIM mission candidate',
			'MIM API product': 'MIM API product and instrument join'
		}[sourceType] ?? sourceType
	);
}

export interface ProductLink {
	label: string;
	url: string;
	kind: 'access' | 'documentation' | 'sample' | 'self-assessment' | 'peer-review' | 'record';
}

export function safeUrl(value: string | null | undefined): string | null {
	if (!value) return null;
	try {
		const url = new URL(value);
		return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
	} catch {
		return null;
	}
}

export function productLinks(product: Product): ProductLink[] {
	const candidates: [string, string | null, ProductLink['kind']][] = [
		['Access data', product.access_url, 'access'],
		['Product documentation', product.information_url, 'documentation'],
		['Sample product', product.sample_product_url, 'sample'],
		['CEOS-ARD self-assessment', product.self_assessment_url, 'self-assessment'],
		['CEOS peer-review outcome', product.peer_review_url, 'peer-review'],
		['Source record', product.ceos_ard_record_url ?? product.source_url, 'record']
	];
	const links: ProductLink[] = [];
	for (const [label, raw, kind] of candidates) {
		const url = safeUrl(raw);
		if (url) links.push({ label, url, kind });
	}
	return links;
}

/** The primary access action, with a documentation fallback when no access link is sourced. */
export function accessAction(product: Product): { label: string; url: string | null; fallback: boolean; explanation: string | null } {
	const access = safeUrl(product.access_url);
	if (access) return { label: 'Access data', url: access, fallback: false, explanation: null };
	const documentation = safeUrl(product.information_url) ?? safeUrl(product.ceos_ard_record_url) ?? safeUrl(product.source_url);
	return {
		label: documentation ? 'Documentation' : 'No access link',
		url: documentation,
		fallback: true,
		explanation: documentation ? 'No verified collection link. The documentation provides product context.' : 'No access or documentation link is recorded.'
	};
}

// Shorten known catalogue wording only. A revised or unfamiliar record keeps its full text.
export function compactFact(fact: Fact): Fact {
	let value = fact.value;
	if (!value || fact.label === 'Mission launches') return fact;
	switch (fact.label) {
		case 'Observation record period':
			if (fact.mim) return { ...fact, label: 'Mission dates', value: value.replace('Mission dates only · ', ''), basis: 'Archive unconfirmed' };
			value = value.replace(/^Earth Engine collection starts 4 August 2014.*/, 'From Aug 2014 · varies by polarisation')
				.replace(/^Global scene archive from 1982\..*/, 'From 1982')
				.replace(/^Reprocessed Level-2A holdings extend back to 2015\..*/, 'From 2015')
				.replace(/^DLR lists a collection start of 27 April 2022 for land-corrected L2A data\./, 'From Apr 2022 (land)')
				.replace(/^DLR lists a collection start of 1 January 2019 for its fourfold-binned L2A series\./, 'From 2019 (binned)')
				.replace(/^NASA lists (.+? 2016) as the start of the validated (.+?) collection\..*/, 'From $1 ($2)')
				.replace(/^Conterminous US from 1982,.*/, 'From 1982 in contiguous US · varies by region')
				.replace(/^Collection 2 ends 30 June 2020\..*/, '2013/14–Jun 2020 by grid')
				.replace(/^2015–2024 for the Earth Engine v2.5.0 annual mosaics.*/, '2015–2024 (v2.5.0)');
			break;
		case 'Reported coverage':
			value = value.startsWith('Global ') ? 'Global' : value.split(' — ')[0]!;
			break;
		case 'Spatial resolution':
			value = value.replace(/ product grid$/, '')
				.replace('25 m (a separate 50 m peer-review variant is also linked)', '25 m · 50 m variant linked')
				.replace('0.8 arc-seconds (about 25 m at the Equator) pixel spacing', '0.8″ (~25 m at Equator)');
			break;
		case 'Nominal revisit':
			value = value.replace(' (source observations)', '').replace('; not product latency', '').replace('per Landsat mission', 'per mission');
	}
	return { ...fact, value, basis: conciseBasis(fact) };
}

export function conciseBasis(fact: Fact) {
	if (!fact.value || !fact.basis || fact.basis === 'Product-level value' || fact.basis === 'Product archive') return null;
	if (/sample/i.test(fact.value) || fact.basis === 'Basis not established') return null;
	if (fact.basis.startsWith('Instrument-level')) return fact.label.includes('instrument') ? null : 'Instrument resolution';
	if (fact.basis === 'Mission-level value') return /mission|orbit|same track/i.test(fact.value) ? null : 'Mission value';
	if (fact.basis === 'Constellation-level value') return /constellation|satellites/i.test(fact.value) ? null : 'Constellation revisit';
	return fact.basis;
}
