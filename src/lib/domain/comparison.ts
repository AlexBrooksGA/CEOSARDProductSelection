/**
 * Aligned comparison rows. Three concepts stay in separate groups: CEOS-ARD assessment,
 * measured quality evidence, and the user's requirements and open checks. Highlighting
 * marks values that differ; it never implies better or worse.
 */
import { activeCriteria } from './criteria';
import {
	accessAction,
	conciseBasis,
	assessmentLabel,
	radiometricBitDepthFact,
	coverageFact,
	instrumentResolutionFact,
	listFact,
	observationPeriodFact,
	outputEncodingFact,
	qualityEvidence,
	revisitFact,
	sourceLabel,
	spatialFact,
	textFact,
	withMimFill,
	type Fact
} from './facts';
import { mimFormatFill, mimInstrumentResolutionFill, mimInstrumentTypeFill, mimMissionStatusText, mimMissionYearsText, mimSwathFill, type MimSummary } from './mim';
import { criterionReasons } from './presentation';
import { CHECK_OUTCOME_LABELS, checkActions, productMeasurementNote, type CheckOutcome, type Guidance, type PurposeAnswers, type ResolvedCheck } from './purpose';
import { evaluateProduct } from './matching';
import type { CqasSummary } from './cqas';
import type { Criteria, Product, ProvenanceRow } from './types';

export interface ComparisonCell {
	text: string | null;
	/** Shown in place of a missing value. */
	missingText?: string;
	detail?: string | null;
	link?: { label: string; url: string } | null;
	links?: { label: string; url: string; internal?: boolean }[];
	/** Extra lines shown one per line under the text. */
	lines?: string[];
	state?: 'met' | 'outside' | 'unknown';
	/** Value from the CEOS MIM database (purple asterisk). */
	mim?: boolean;
}

export interface ComparisonRow {
	id: string;
	label: string;
	help?: string;
	cells: ComparisonCell[];
	differs: boolean;
	/** Values cannot be compared directly (different metrics or bases). */
	incomparable?: string | null;
}

export interface ComparisonGroup {
	id: string;
	title: string;
	description: string;
	optional: boolean;
	rows: ComparisonRow[];
}

export const OPTIONAL_GROUPS = [
	{ id: 'technical', title: 'Technical characteristics' },
	{ id: 'instrument', title: 'Missions and instruments' },
	{ id: 'provenance', title: 'Provenance' }
] as const;
export const OPTIONAL_GROUP_IDS = OPTIONAL_GROUPS.map((group) => group.id) as string[];

function factCell(fact: Fact): ComparisonCell {
	return {
		text: fact.value,
		missingText: fact.missing?.text,
		detail: [conciseBasis(fact), fact.note].filter(Boolean).join(' · ') || null,
		...(fact.mim ? { mim: true } : {})
	};
}

function row(id: string, label: string, cells: ComparisonCell[], help?: string): ComparisonRow {
	const comparable = cells.map((cell) => `${cell.text ?? cell.missingText ?? ''}|${cell.state ?? ''}|${cell.lines?.join('|') ?? ''}`);
	return { id, label, help, cells, differs: new Set(comparable).size > 1 };
}

export interface ComparisonPurpose {
	sentence: string;
	statusLabel: string;
	outputNote: string | null;
	guidance: Guidance;
	answers: PurposeAnswers;
	checks: ResolvedCheck[];
	outcome: (productId: string, checkId: string) => { outcome: CheckOutcome; note: string } | null;
	detailHref: (product: Product) => string;
}

/** C-QAS report summaries for the compared products (proposed; example data until C-QAS produces real reports). */
export interface ComparisonCqas {
	summaries: Record<string, CqasSummary>;
	detailHref: (product: Product) => string;
}

export const CQAS_ROW_HELP = 'Proposed. Checks on example scenes at cal/val sites, separate from the CEOS-ARD assessment; values from different sites, sensors or PFS versions are not directly comparable.';

export function instrumentClass(p: Product, summary?: MimSummary | null): Fact {
	const type = mimInstrumentTypeFill(summary);
	const value = p.sensor_or_instrument_type;
	return type ? { label: 'Instrument classification', value: type.value, mim: true }
		: { label: 'Instrument classification', value: value === p.instruments.join(', ') ? null : value };
}

export function buildComparison(
	products: Product[],
	criteria: Criteria,
	optionalGroups: string[],
	provenance: Record<string, Record<string, ProvenanceRow>> = {},
	purpose: ComparisonPurpose | null = null,
	cqas: ComparisonCqas | null = null,
	/** CEOS MIM database summaries by product ID; used only to fill gaps and add mission rows. */
	mimSummaries: Record<string, MimSummary> = {}
): ComparisonGroup[] {
	const prov = (product: Product) => provenance[product.id];
	const mim = (product: Product) => mimSummaries[product.id] ?? null;
	const mimMissingText = (product: Product) => (mim(product) ? 'No missions recorded in the CEOS MIM database' : 'Not linked to the CEOS MIM database');
	const groups: ComparisonGroup[] = [];

	const active = activeCriteria(criteria);
	groups.push({
		id: 'requirements',
		title: 'My requirements and open checks',
		description: [
			purpose ? `${purpose.sentence} (${purpose.statusLabel}.)` : null,
			active.length
				? 'Reported characteristics against your screening criteria. Meeting them does not establish suitability for your application.'
				: 'No screening criteria are active. Area/period availability and task-specific checks remain open.',
			purpose?.outputNote ?? null
		]
			.filter(Boolean)
			.join(' '),
		optional: false,
		rows: [
			...active.map(([name]) => {
				const cells = products.map((product) => {
					const reason = criterionReasons(evaluateProduct(product, { criteria }), criteria).find((item) => item.name === name);
					return reason
						? { text: reason.state === 'met' ? `Reported value meets your criterion (${reason.reported})` : reason.state === 'outside' ? `Outside your ${reason.mode === 'required' ? 'requirement' : 'preference'} (reported ${reason.reported})` : 'Evidence needed — not reported (manual check)', state: reason.state, detail: `${reason.target} · ${reason.mode === 'required' ? 'Required' : 'Preferred'}` }
						: { text: null, missingText: 'Not evaluated' };
				});
				const label = criterionReasons(evaluateProduct(products[0]!, { criteria }), criteria).find((item) => item.name === name)?.label ?? name;
				return row(`criterion-${name}`, label, cells);
			}),
			...(purpose
				? [
						row(
							'purpose-measurement',
							'Measurement for your purpose',
							products.map((p) => ({ text: productMeasurementNote(purpose.guidance, purpose.answers, p), missingText: 'No guidance note for this measurement family' }))
						),
						...purpose.checks.map((check) =>
							row(
								`check-${check.id}`,
								check.label,
								products.map((p) => {
									const outcome = purpose.outcome(p.id, check.id);
									return {
										text: outcome && outcome.outcome !== 'open' ? `Your record: ${CHECK_OUTCOME_LABELS[outcome.outcome]}` : 'Manual check — open',
										detail: outcome?.note ? `Your note: ${outcome.note}` : null,
										links: checkActions(check, p, purpose.guidance, purpose.detailHref(p))
									};
								}),
								check.why
							)
						)
					]
				: [row('open-checks', 'Open checks', products.map(() => ({ text: 'Area and period availability; task-specific accuracy and suitability', detail: 'Not checked by this explorer' })))])
		]
	});

	groups.push({
		id: 'spatial-temporal',
		title: 'Spatial and temporal characteristics',
		description: 'Revisit describes observation opportunities. Check the provider archive for imagery at your location and dates.',
		optional: false,
		rows: [
			row('spatial', 'Spatial resolution', products.map((p) => factCell(spatialFact(p, prov(p)))), 'Product grid or resolution. An instrument value is shown only as a labelled display fallback.'),
			row('revisit', 'Nominal revisit', products.map((p) => factCell(revisitFact(p, prov(p)))), 'An observation opportunity, not guaranteed usable imagery.'),
			row('record-period', 'Observation record period', products.map((p) => factCell(observationPeriodFact(p, mim(p))))),
			row('coverage', 'Reported coverage', products.map((p) => factCell(coverageFact(p, prov(p)))), 'Broad reported scope; not proof of coverage at a particular place.'),
		]
	});

	groups.push({
		id: 'assessment',
		title: 'CEOS-ARD assessment',
		description: 'Conformance with a named Product Family Specification (PFS). PFS version is not a product processing version; Threshold and Goal are PFS terms, not your Required/Preferred settings.',
		optional: false,
		rows: [
			row('status', 'Assessment status', products.map((p) => ({ text: assessmentLabel(p).text, detail: p.ceos_ard_status !== assessmentLabel(p).text && !(p.ceos_ard_verified && p.ceos_ard_status === 'CEOS-ARD') ? `Recorded status: ${p.ceos_ard_status}` : null }))),
			row('pfs', 'PFS and version', products.map((p) => mim(p)?.specVersion ? { text: [p.pfs_type, mim(p)?.specVersion].filter(Boolean).join(' '), mim: true } : factCell(textFact(p, 'PFS', 'ceos_ard_pfs', prov(p))))),
			row('level', 'Assessment level', products.map((p) => factCell(textFact(p, 'Level', 'ceos_ard_assessment_level', prov(p))))),
			row('approval', 'Approval date', products.map((p) => mim(p)?.approvalDate ? { text: mim(p)!.approvalDate!, mim: true } : factCell(textFact(p, 'Approval date', 'approval_date', prov(p))))),
			row(
				'evidence',
				'Assessment evidence',
				products.map((p) => {
					const links = [
						p.self_assessment_url ? { label: 'Self-assessment', url: p.self_assessment_url } : null,
						p.peer_review_url ? { label: 'Peer review', url: p.peer_review_url } : null
					].filter((item): item is { label: string; url: string } => Boolean(item));
					return { text: links.length ? links.map((l) => l.label).join(' and ') : null, missingText: 'No assessment documents linked', links };
				})
			),
			row('qualifications', 'Qualifications', products.map((p) => factCell(textFact(p, 'Qualifications', 'ard_tier_notes', prov(p)))))
		]
	});

	const quality = (kind: 'geometric' | 'radiometric') =>
		products.map((p) => {
			const evidence = qualityEvidence(p, kind, prov(p));
			return evidence.reported
				? { text: evidence.display, detail: [evidence.sourceKind, evidence.sourceTitle].filter(Boolean).join(' · ') || null, link: evidence.sourceUrl ? { label: 'Source', url: evidence.sourceUrl } : null }
				: { text: null, missingText: evidence.missing?.text };
		});
	const geometric = row('geometric', 'Geometric accuracy / uncertainty', quality('geometric'));
	const radiometric = row('radiometric', 'Radiometric accuracy / uncertainty', quality('radiometric'));
	for (const [qualityRow, prefix] of [[geometric, 'geometric_accuracy'], [radiometric, 'radiometric_accuracy']] as const) {
		const metrics = new Set(products.filter((p) => p[`${prefix}_display`]).map((p) => `${p[`${prefix}_metric`] ?? '?'}|${p[`${prefix}_unit`] ?? '?'}`));
		if (metrics.size > 1 || (metrics.size === 1 && [...metrics][0]!.includes('?'))) {
			qualityRow.incomparable = 'Reported values use different or unstated metrics, units or scopes; compare the definitions, not the numbers.';
		}
	}
	const qualityRows = [geometric, radiometric];
	// Shown only when at least one compared product has a C-QAS report.
	if (cqas && products.some((p) => cqas.summaries[p.id])) {
		const cqasRow = row(
				'cqas',
				'C-QAS checks (proposed)',
				products.map((p) => {
					const summary = cqas.summaries[p.id];
					if (!summary) return { text: null, missingText: 'No C-QAS check' };
					const [first, ...rest] = summary.lines;
					return { text: first ?? null, lines: rest, detail: summary.provenance, links: [{ label: 'See C-QAS quality checks', url: `${cqas.detailHref(p)}#cqas`, internal: true }] };
				}),
				CQAS_ROW_HELP
			);
		// Reports cover different scenes (and possibly PFS versions): flag them as not directly comparable.
		if (products.filter((p) => cqas.summaries[p.id]).length > 1) cqasRow.incomparable = 'Each C-QAS check uses different scenes and sites; compare what was checked, not just the numbers.';
		qualityRows.push(cqasRow);
	}
	groups.push({
		id: 'quality',
		title: 'Measured quality evidence',
		description: 'Reported geometric or radiometric evidence with its source. Absent evidence does not mean poor quality; provider values are not assumed to be independent validation.',
		optional: false,
		rows: qualityRows
	});

	groups.push({
		id: 'access',
		title: 'Format and access',
		description: 'External provider portals perform the next area, period and access checks. This explorer does not download or validate imagery.',
		optional: false,
		rows: [
			row('measurement', 'Measurement and quality layers', products.map((p) => factCell(textFact(p, '', 'measurement_detail', prov(p))))),
			row('conditions', 'How to obtain data', products.map((p) => factCell(textFact(p, '', 'access_conditions', prov(p))))),
			row('format', 'Data format', products.map((p) => factCell(withMimFill(textFact(p, 'Data format', 'data_format', prov(p)), mimFormatFill(mim(p)))))),
			row(
				'access',
				'Access',
				products.map((p) => {
					const action = accessAction(p);
					return { text: action.fallback ? action.explanation : p.access_conditions || 'Check provider terms', link: action.url ? { label: action.label, url: action.url } : null };
				})
			)
		]
	});

	if (optionalGroups.includes('technical')) {
		groups.push({
			id: 'technical',
			title: 'Technical characteristics',
			description: 'Processing and encoding details. Output storage is not radiometric quality.',
			optional: true,
			rows: [
				row('correction', 'Atmospheric or radiometric correction', products.map((p) => factCell(textFact(p, '', 'atmospheric_correction', prov(p))))),
				row('dem', 'Elevation model', products.map((p) => factCell(textFact(p, '', 'elevation_model', prov(p))))),
				row('crs', 'Coordinate reference system', products.map((p) => factCell(textFact(p, '', 'coordinate_system', prov(p))))),
				row('encoding', 'Output encoding', products.map((p) => factCell(outputEncodingFact(p, prov(p))))),
				row('bits', 'Radiometric bit depth', products.map((p) => factCell(radiometricBitDepthFact(p, prov(p))))),
				row('swath', 'Swath width', products.map((p) => factCell(withMimFill(textFact(p, '', 'swath_width', prov(p)), mimSwathFill(mim(p)))))),
				row('operational', 'Operational status', products.map((p) => factCell(textFact(p, '', 'operational_status', prov(p)))))
			]
		});
	}
	if (optionalGroups.includes('instrument')) {
		groups.push({
			id: 'instrument',
			title: 'Missions and instruments',
			description: 'Instrument values describe the sensor, not the delivered product.',
			optional: true,
			rows: [
				row('missions', 'Missions', products.map((p) => factCell(listFact(p, '', 'missions')))),
				row('instruments', 'Instruments', products.map((p) => factCell(listFact(p, '', 'instruments')))),
				row('sensor', 'Sensor or instrument type', products.map((p) => factCell(instrumentClass(p, mim(p))))),
				row('instrument-resolution', 'Finest instrument resolution', products.map((p) => factCell(withMimFill(instrumentResolutionFact(p), mimInstrumentResolutionFill(mim(p)))))),
				...(products.some((p) => mim(p))
					? [
							row('orbit', 'Orbit and altitude', products.map((p) => ({ text: mim(p)?.orbit ?? null, mim: Boolean(mim(p)?.orbit) }))),
							row('orbit-repeat', 'Orbit repeat (mission)', products.map((p) => ({ text: mim(p)?.repeat ?? null, mim: Boolean(mim(p)?.repeat) }))),
							row('wavebands', 'Instrument wavebands', products.map((p) => ({ text: mim(p)?.spectrum ?? null, mim: Boolean(mim(p)?.spectrum) }))),
							row('mission-status', 'Mission status', products.map((p) => ({ text: mimMissionStatusText(mim(p)), missingText: mimMissingText(p), mim: Boolean(mim(p)?.missions.length) }))),
							row('mission-years', 'Mission years (launch–end of life)', products.map((p) => ({ text: mimMissionYearsText(mim(p)), missingText: mimMissingText(p), detail: mim(p)?.missions.length ? 'End year is planned or actual end of life' : null, mim: Boolean(mim(p)?.missions.length) })))
						]
					: [])
			]
		});
	}
	if (optionalGroups.includes('provenance')) {
		groups.push({
			id: 'provenance',
			title: 'Provenance',
			description: 'Catalogue checking dates describe when sources were consulted, not when observations or measurements were made.',
			optional: true,
			rows: [
				row('source', 'Record source', products.map((p) => ({ text: sourceLabel(p.source_type) }))),
				row(
					'checked',
					'Catalogue last checked',
					products.map((p) => {
						const dates = [...new Set(Object.values(prov(p) ?? {}).map((r) => r.date_checked).filter(Boolean))].sort();
						return { text: dates.length ? dates.join(', ') : null, missingText: 'No research-log dates for this record' };
					})
				),
				row('notes', 'Record notes', products.map((p) => factCell(textFact(p, '', 'notes', prov(p)))))
			]
		});
	}
	return groups;
}
