<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { onMount, tick } from 'svelte';
	import ProductDetail from '$lib/components/product-detail-v2/ProductDetail.svelte';
	import { layoutPreference } from '$lib/components/product-detail-v2/preference';
	import AgencyMark from '$lib/components/AgencyMark.svelte';
	import AssessmentBadge from '$lib/components/AssessmentBadge.svelte';
	import Disclosure from '$lib/components/Disclosure.svelte';
	import ExternalLink from '$lib/components/ExternalLink.svelte';
	import FactList from '$lib/components/FactList.svelte';
	import FamilyMark from '$lib/components/FamilyMark.svelte';
	import PurposeChecks from '$lib/components/purpose/PurposeChecks.svelte';
	import CqasMonitoring from '$lib/components/cqas/CqasMonitoring.svelte';
	import CqasV3Section from '$lib/components/cqas/CqasV3Section.svelte';
	import CqasSection from '$lib/components/cqas/CqasSection.svelte';
	import MimFootnote from '$lib/components/MimFootnote.svelte';
	import MimMark from '$lib/components/MimMark.svelte';
	import MimPanel from '$lib/components/MimPanel.svelte';
	import { mimFormatFill, mimInstrumentResolutionFill, mimInstrumentTypeFill, mimSwathFill, sameUrl } from '$lib/domain/mim';
	import { channelLabel, formatNumber, geometricMetres, geometricTerm, headlineChannel, radValue } from '$lib/domain/cqas';
	import { guidanceStatus, purposeSentence } from '$lib/domain/purpose';
	import {
		accessAction,
		coverageFact,
		evidenceKindLabel,
		instrumentResolutionFact,
		isMimRecord,
		listFact,
		missingState,
		observationPeriodFact,
		outputEncodingFact,
		productLinks,
		qualityEvidence,
		qualitySummary,
		radiometricBitDepthFact,
		revisitFact,
		sourceLabel,
		spatialFact,
		textFact,
		withMimFill
	} from '$lib/domain/facts';
	import { instrumentClass } from '$lib/domain/comparison';
	import { FAMILY_BY_VALUE, CEOS_ARD_URL } from '$lib/domain/guidance';
	import { PROVENANCE_FIELD_ALIASES } from '$lib/domain/provenance';
	import { app } from '$lib/state/app.svelte';

	let { data } = $props();
	const store = app();
	let product = $derived(store.productsById[data.id] ?? data.mimProduct ?? null);
	let prov = $derived(data.provenance ?? store.provenanceFor(data.id));
	let presented = $derived(product ? store.presentProduct(product) : null);
	let outside = $derived(product ? store.outsideReasons(product) : null);
	let shortlisted = $derived(store.explorer.shortlist.includes(data.id));
	let compared = $derived(store.explorer.compare.includes(data.id));
	let access = $derived(product ? accessAction(product) : null);
	let links = $derived(product ? productLinks(product).filter(link => ['documentation','sample'].includes(link.kind) && link.url !== access?.url) : []);
	// Full C-QAS report from this page's load (example data until C-QAS produces real reports).
	let cqas = $derived(product && !data.cqasV3Reports.length && data.cqasReport && data.id === product.id ? data.cqasReport : null);
	// CEOS MIM database: full details for curated products, compact summary for gap fills.
	let mim = $derived(data.mimDetails && product && data.id === product.id ? data.mimDetails : null);
	let mimSummary = $derived(product ? (store.mimSummaries[product.id] ?? null) : null);
	let recordId = $derived(mim?.product.product_id ?? mimSummary?.productId ?? product?.id.match(/^mim-product:(\d+)$/)?.[1]);
	let mimLinks = $derived.by(() => {
		if (!mim || !product) return [];
		const curated = [product.access_url, product.information_url, product.self_assessment_url, product.peer_review_url, product.sample_product_url];
		return [
			{ label: 'Access (recorded in MIM)', url: mim.product.access_url },
			{ label: 'Documentation (recorded in MIM)', url: mim.product.instrument_links.find((l) => l.documentation_url)?.documentation_url ?? null },

		].filter((link): link is { label: string; url: string } => Boolean(link.url) && !curated.some((url) => sameUrl(url, link.url)));
	});
	let evidenceOpen = $state(true);
	let cqasLabel = $derived(cqas ? (cqas.data_status === 'example' ? 'C-QAS example' : 'C-QAS') : '');
	/** The link navigates to #cqas normally (so :target highlights it); this only moves focus there too. */
	function jumpToCqas(event: MouseEvent) {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		evidenceOpen = true;
		setTimeout(() => document.getElementById('cqas')?.focus({ preventScroll: true }), 0);
	}
	let cameFromResults = $state(false);
	let useNewLayout = $state(false);
	function selectLayout(enabled: boolean) {
		useNewLayout = enabled;
		if (location.hash === '#cqas') evidenceOpen = true;
		if (location.hash) void tick().then(() => {
			document.getElementById(location.hash.slice(1))?.scrollIntoView();
		});
	}
	onMount(() => layoutPreference.subscribe(selectLayout));
	afterNavigate(({ from, to }) => {
		if (from?.url.pathname !== to?.url.pathname) evidenceOpen = true;
		if (location.hash === '#cqas') {
			evidenceOpen = true;
			requestAnimationFrame(() => document.getElementById('cqas')?.scrollIntoView());
		}
		cameFromResults = from?.url?.pathname === '/';
	});

	let checkedDates = $derived([...new Set(Object.values(prov ?? {}).map((row) => row.date_checked))].sort());
	const EVIDENCE_FIELDS: [string, string][] = [
		['ceos_ard_status', 'Assessment status'],
		['pfs_version', 'PFS version'],
		['approval_date', 'Approval date'],
		['ard_tier', 'Assessment level'],
		['measurement_detail', 'Measurement and quality layers'],
		['access_conditions', 'Access conditions'],
		['archive_period', 'Observation record period'],
		['output_data_type', 'Science data type'],
		['sample_product_url', 'Sample product'],
		['atmospheric_correction', 'Atmospheric or radiometric correction'],
		['spatial_resolution_display', 'Grid and variants'],
		['spatial_resolution_m', 'Spatial resolution'],
		['nominal_revisit_display', 'Nominal revisit'],
		['geographic_coverage', 'Reported coverage'],
		['geometric_accuracy_display', 'Geometric accuracy'],
		['radiometric_accuracy_display', 'Radiometric accuracy'],
		['output_storage_bit_depth', 'Output storage'],
		['data_format', 'Data format'],
		['access_url', 'Access link']
	];
	function back(event: MouseEvent) {
		if (cameFromResults) {
			event.preventDefault();
			history.back();
		}
	}
</script>

<svelte:head>
	<title>{product ? product.product_name : 'Product not available'} · CEOS-ARD Product Explorer</title>
</svelte:head>

<div class="frame page">
	<div class="layout-choice">
		<p><a href={store.href('/')} onclick={back}>← Back to results</a></p>
		{#if product}
			<label><input type="checkbox" checked={useNewLayout} onchange={(event) => layoutPreference.set(event.currentTarget.checked)} /> Use new layout for all products</label>
		{/if}
	</div>

	{#if !product}
		<div class="panel stack">
			<h1>Record not available</h1>
			<p class="mono small">{data.id}</p>
			<p>{data.valid ? store.unresolvedReason(data.id) : 'This is not a valid product identifier.'}</p>
			{#if data.id.startsWith('mim-product:') && store.mimStatus.configured && !store.mimLoaded}
				<button type="button" class="button primary" disabled={store.mimBusy} onclick={() => store.mimRequest('load')}>Load MIM products</button>
			{/if}
			{#if shortlisted}
				<p class="small secondary">It stays on your shortlist with any notes until you remove it.</p>
				<button type="button" class="button" onclick={() => store.toggleShortlist(data.id)}>Remove from shortlist</button>
			{/if}
		</div>
	{:else}
		{#if useNewLayout}
			{#key product.id}
				<ProductDetail {product} {prov} {presented} {outside} {mim} {mimSummary} {recordId} visuals={data.missionVisuals}
					{access} {links} {mimLinks} {shortlisted} {compared} {cqas} {checkedDates}
					evidenceFields={EVIDENCE_FIELDS} reports={data.cqasV3Reports} series={data.cqasSeries} alerts={data.cqasAlerts} />
			{/key}
		{:else}
		<nav class="jump row" aria-label="Product sections">
			<a href="#overview">Overview</a><a href="#facts-heading">Specifications</a>
			<a href="#mission">Mission</a><a href="#technical-heading">Format &amp; processing</a>
			<a href="#assessment-heading">Assessment</a><a href="#quality-heading">Quality</a><a href="#sources">Sources</a>
		</nav>
		<header id="overview" class="detail-head panel">
			<div class="spread">
				<FamilyMark family={product.product_family} />
				<AgencyMark {product} />
			</div>
			<h1>{product.product_name}</h1>
			{#if product.official_product_name && product.official_product_name !== product.product_name}<p class="secondary">Official name: {product.official_product_name}</p>{/if}
			<p class="secondary">
				{product.provider ?? 'Provider not reported'}
				{#if FAMILY_BY_VALUE[product.product_family ?? '']}<span class="small"> — {FAMILY_BY_VALUE[product.product_family ?? '']!.explanation}</span>{/if}
			</p>
			<div class="row">
				<AssessmentBadge {product} showPfs={false} />{#if isMimRecord(product)}<span class="badge info">MIM record</span>{/if}
				{#if cqas}<span><a class="badge info cq-badge" href="#cqas" onclick={jumpToCqas}><span aria-hidden="true">◉</span>{cqasLabel} checks <span aria-hidden="true">↓</span></a><span class="cq-proposed">Proposed</span></span>{/if}
			</div>
			{#if outside}
				<p class="notice warn">Outside current results: {outside.map((reason) => reason.reason).join(' ')}</p>
			{/if}
			<div class="row actions">
				<button type="button" class="button" aria-pressed={shortlisted} onclick={() => store.toggleShortlist(product.id)}>{shortlisted ? '✓ On shortlist — remove' : 'Add to shortlist'}</button>
				<button type="button" class="button" aria-pressed={compared} onclick={() => store.toggleCompare(product.id)}>{compared ? '✓ In comparison — remove column' : 'Compare'}</button>
				{#if recordId}
					<ExternalLink href="https://ceos-capabilities.org/product/{recordId}" class="button">
						<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
							<ellipse cx="12" cy="5" rx="9" ry="3" />
							<path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0" />
						</svg>
						View MIM record
					</ExternalLink>
				{/if}
				{#if access?.url}<ExternalLink href={access.url} class="button primary">{access.label}</ExternalLink>{/if}
			</div>
			{#if access?.fallback}<p class="hint">{access.explanation}</p>{/if}
			{#if product.access_conditions}<p class="hint">{product.access_conditions}</p>{/if}
			{#if product.product_update_frequency_display}<p class="hint">Product updates · {product.product_update_frequency_display}</p>{/if}
		</header>

		<section class="panel stack" aria-labelledby="facts-heading">
			<h2 id="facts-heading">Key dataset characteristics</h2>
			{#if product.measurement_detail}
				<p>{product.measurement_detail}
					{#if prov?.measurement_detail?.source_url}
						<ExternalLink href={prov.measurement_detail.source_url}>Source</ExternalLink>
					{/if}
				</p>
			{/if}
			<FactList facts={[spatialFact(product, prov), revisitFact(product, prov), observationPeriodFact(product, mimSummary), coverageFact(product, prov)]} />
			<p class="hint">Check the provider archive for images at your location and dates. Revisit describes observation opportunities.</p>
		</section>

		<div id="mission">{#if mim}<MimPanel details={mim} visuals={data.missionVisuals} />{:else}
			<section class="panel stack"><h2>Missions and instruments</h2>
				<FactList facts={[listFact(product, 'Missions', 'missions'), listFact(product, 'Instruments', 'instruments'), instrumentClass(product, mimSummary), withMimFill(instrumentResolutionFact(product), mimInstrumentResolutionFill(mimSummary))]} />
				<p class="hint">Instrument values describe the sensor and can differ from the delivered product's grid or mode-specific resolution. They are never used for product matching.</p>
			
			</section>
		{/if}

		</div>
		<section class="panel stack" aria-labelledby="technical-heading">
			<h2 id="technical-heading">Data format, processing and delivery</h2>
			
				<FactList
					facts={[
						textFact(product, 'Atmospheric or radiometric correction', 'atmospheric_correction', prov),
						textFact(product, 'Elevation model', 'elevation_model', prov),
						textFact(product, 'Coordinate reference system', 'coordinate_system', prov),
						withMimFill(textFact(product, 'Data format', 'data_format', prov), mimFormatFill(mimSummary)),
						outputEncodingFact(product, prov),
						radiometricBitDepthFact(product, prov),
						withMimFill(textFact(product, 'Swath width', 'swath_width', prov), mimSwathFill(mimSummary)),
						textFact(product, 'Operational status', 'operational_status', prov)
					]}
				/>
				
			</section>
			<section class="panel stack" aria-labelledby="links-heading">
			<h2 id="links-heading">Documentation and samples</h2>
			{#if !links.length && !mimLinks.length}<p class="hint">No additional documentation or samples recorded.</p>{/if}
			{#if links.length}
				<ul class="links">{#each links as link (link.kind)}<li><ExternalLink href={link.url}>{link.label}</ExternalLink></li>{/each}</ul>
			{/if}
			{#if mimLinks.length}
				<ul class="links">{#each mimLinks as link (link.url)}<li><ExternalLink href={link.url}>{link.label}</ExternalLink><MimMark /></li>{/each}</ul>
			{/if}
		</section>

		<div class="concepts">
			<section class="panel stack" aria-labelledby="assessment-heading">
				<h2 id="assessment-heading">CEOS-ARD assessment</h2>
				<p class="hint">Conformance with a named Product Family Specification (PFS). The PFS version is not the product's processing version. Threshold and Goal are PFS terms, not your Required/Preferred settings.</p>
				<FactList
					facts={[
						
						{ label: 'PFS and version', value: mim?.product.certification?.spec_version ? [product.pfs_type, mim.product.certification.spec_version].join(' ') : product.ceos_ard_pfs, mim: Boolean(mim?.product.certification?.spec_version) },
						textFact(product, isMimRecord(product) ? 'MIM product status' : 'Assessment level', 'ceos_ard_assessment_level', prov),
						{ label: 'Approval date', value: mim?.product.certification?.approval_date ?? product.approval_date, mim: Boolean(mim?.product.certification?.approval_date) },
						{ label: 'Assessed identity', value: product.ceos_ard_assessment_id ?? product.official_product_name ?? product.product_name },
						{ label: 'Product processing version', value: null, missing: { kind: 'not-established', text: 'Not established in this catalogue' } }
					]}
				/>
				<Disclosure key="detail:qualifications" label="Assessment evidence and qualifications">
				<p class="small">
					{#if product.self_assessment_url || product.peer_review_url}
						{#if product.self_assessment_url}<ExternalLink href={product.self_assessment_url}>Self-assessment</ExternalLink>{/if}
						{#if product.self_assessment_url && product.peer_review_url} · {/if}
						{#if product.peer_review_url}<ExternalLink href={product.peer_review_url}>CEOS peer-review outcome</ExternalLink>{/if}
					{:else}<span class="missing">No assessment documents linked</span>{/if}
				</p>
					{#if mim?.product.certification?.review_url && !sameUrl(product.peer_review_url, mim.product.certification.review_url)}<ExternalLink href={mim.product.certification.review_url}>MIM review record</ExternalLink><MimMark />{/if}
					<p>{product.ard_tier_notes ?? missingState(product, 'ard_tier_notes', prov).text}</p>
					{#if product.notes}<p class="small secondary">{product.notes}</p>{/if}
					<p class="hint">An old approval date alone does not mean the assessment has expired; superseded information is shown only when a source confirms it. <ExternalLink href={CEOS_ARD_URL}>CEOS-ARD register</ExternalLink></p>
				</Disclosure>
			</section>

			<section class="panel stack" aria-labelledby="quality-heading">
				<h2 id="quality-heading">Measured quality evidence</h2>
				<p><strong>{qualitySummary(product)}</strong></p>
				<p class="hint">Absent evidence does not mean poor quality. Provider-reported values are not assumed to be independent validation, and different metrics are not directly comparable.</p>
				<Disclosure key="detail:quality" label="Geometric and radiometric evidence">
					{#each [qualityEvidence(product, 'geometric', prov), qualityEvidence(product, 'radiometric', prov)] as evidence (evidence.kind)}
						<div class="evidence">
							<h3>{evidence.label}</h3>
							{#if evidence.reported}
								<p>{evidence.display}</p>
								<dl class="facts">
									<div class="fact"><dt>Metric</dt><dd>{evidence.metric ?? 'Not stated'}</dd></div>
									<div class="fact"><dt>Value and unit</dt><dd>{evidence.value ?? '—'} {evidence.unit ?? ''}</dd></div>
									<div class="fact"><dt>Source kind</dt><dd>{evidence.sourceKind ?? 'Not established'}</dd></div>
									<div class="fact"><dt>Scope, method, date</dt><dd class="missing">Not established in this catalogue</dd></div>
								</dl>
								{#if evidence.sourceUrl}<p class="small"><ExternalLink href={evidence.sourceUrl}>{evidence.sourceTitle ?? 'Source'}</ExternalLink>{#if evidence.dateChecked} · catalogue checked {evidence.dateChecked}{/if}</p>{/if}
							{:else}
								<p class="missing">{evidence.missing?.text}</p>
							{/if}
						</div>
					{/each}
				</Disclosure>
				{#if cqas}
					{@const channel = headlineChannel(cqas)}
					<p class="notice">
						<span><strong>{cqasLabel} checks</strong><span class="cq-proposed">Proposed</span></span>
						<span>On one example scene: {formatNumber(geometricMetres(cqas))} m {geometricTerm(cqas)}{#if cqas.radiometric && channel} and a {radValue(cqas.radiometric, channel.difference)} {cqas.radiometric.short_quantity} difference ({channelLabel(channel)}){/if}. <a href="#cqas" onclick={jumpToCqas}>See C-QAS quality checks ↓</a></span>
					</p>
				{/if}
			</section>

			<section class="panel stack" class:wide={Boolean(store.purposeAnswers)} aria-labelledby="requirements-heading">
				<h2 id="requirements-heading">My requirements and open checks</h2>
				{#if store.purposeAnswers}
					<p class="small secondary">For your purpose: <strong>{purposeSentence(store.purposeAnswers, store.guidance, { includePrivate: store.purposeContext?.kind === 'ok' && store.purposeContext.source === 'session' })}</strong> · {guidanceStatus(store.guidance, store.purposeAnswers).label}</p>
				{/if}
				{#if presented && presented.reasons.length}
					<ul class="reasons">
						{#each presented.reasons as reason (reason.name)}
							<li><span class="state {reason.state}" aria-hidden="true">{reason.state === 'met' ? '✓' : reason.state === 'outside' ? '△' : '?'}</span> {reason.text}</li>
						{/each}
					</ul>
				{:else}
					<p class="secondary">No screening criteria are active. <a href={store.href('/')}>Set criteria in Discover</a>.</p>
				{/if}
				<p><strong>Still to check</strong></p>
				<ul class="small">
					<li>Observations for your area and period — not checked here; use the provider access portal.</li>
					<li>Task-specific geometric and radiometric accuracy and suitability for your application.</li>
					{#if presented}{#each presented.requiredUnknown as reason (reason.name)}<li>{reason.label}: not reported — check the provider documentation.</li>{/each}{/if}
				</ul>
				{#if store.purposeAnswers}
					<h3 class="purpose-checks-heading">Checks for your purpose</h3>
					<PurposeChecks {product} detailHref={store.href(`/products/${encodeURIComponent(product.id)}`)} />
				{/if}
				<p class="hint">Meeting your criteria, or holding a CEOS-ARD assessment, does not establish suitability for your application.</p>
			</section>
		</div>

		{#if data.cqasSeries.length || data.cqasAlerts.length || data.cqasV3Reports.length || cqas}
		<details class="panel" bind:open={evidenceOpen}>
			<summary>C-QAS quality checks and supporting evidence</summary>
			{#if data.cqasSeries.length || data.cqasAlerts.length}<CqasMonitoring series={data.cqasSeries} alerts={data.cqasAlerts} />{/if}
		{#if data.cqasV3Reports.length}<CqasV3Section monitoringHref={store.href('/monitoring')} reports={data.cqasV3Reports} />{/if}
		{#if cqas && !data.cqasV3Reports.length}{#key product.id}<CqasSection report={cqas} {product} />{/key}{/if}

		</details>
		{/if}
		<section id="sources" class="panel stack"><h2>Sources and provenance</h2>
			<Disclosure key="detail:provenance" label="Provenance">
				<FactList
					facts={[
						{ label: 'Record source', value: sourceLabel(product.source_type) },
						{ label: 'Catalogue sources last checked', value: checkedDates.length ? checkedDates.join(', ') : null, missing: { kind: 'not-established', text: isMimRecord(product) ? 'Retrieved from MIM; see the MIM status for load time' : 'No research-log dates' }, note: 'Checking dates are not observation or measurement dates.' },
						{ label: 'Stable identifier', value: product.id }
					]}
				/>
				{#if product.source_url}<p class="small"><ExternalLink href={product.source_url}>Source record</ExternalLink></p>{/if}
				{#if prov}
					<table class="evidence-table">
						<caption>Field-level research log (selected fields)</caption>
						<thead><tr><th scope="col">Field</th><th scope="col">Evidence</th><th scope="col">Confidence</th><th scope="col">Checked</th></tr></thead>
						<tbody>
							{#each EVIDENCE_FIELDS as [field, label] (field)}
								{@const row = prov[PROVENANCE_FIELD_ALIASES[field] ?? field]}
								{#if row}
									<tr>
										<th scope="row">{label}</th>
										<td>{#if row.source_url}<ExternalLink href={row.source_url}>{row.source_title}</ExternalLink>{:else}{row.source_title}{/if}<span class="small secondary"> · {evidenceKindLabel(row.evidence_level)}</span></td>
										<td>{row.confidence.replaceAll('_', ' ')}</td>
										<td class="mono">{row.date_checked}</td>
									</tr>
								{/if}
							{/each}
						</tbody>
					</table>
				{/if}
			</Disclosure>
		</section>
		{#if (mim || mimSummary) && store.mimSource}<MimFootnote source={store.mimSource} />{/if}
		{/if}
	{/if}
</div>

<style>
	.layout-choice { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
	.layout-choice label { display: flex; gap: 8px; align-items: center; font-size: .92rem; cursor: pointer; }
	.layout-choice input { margin: 0; width: 18px; height: 18px; accent-color: var(--accent); }
	@media (max-width: 540px) { .layout-choice { flex-direction: column; align-items: start; } }
	.jump { background: var(--panel); padding: 10px 16px; border-block: 1px solid var(--line); gap: 8px 20px; font-weight: 600; font-size: .92rem; }
	.page { gap: 18px; }
	summary { cursor: pointer; font-weight: 600; }
	:where(h2, #mission, #overview, #sources) { scroll-margin-top: 76px; }
	.detail-head {
		display: grid;
		gap: 10px;
	}
	.concepts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
		gap: var(--space-2);
		align-items: start;
	}
	.wide {
		grid-column: 1 / -1;
	}
	.purpose-checks-heading {
		margin-top: var(--space-1);
	}
	.evidence + .evidence {
		margin-top: var(--space-2);
	}
	.evidence h3 {
		font-size: 0.95rem;
		margin-bottom: 4px;
	}
	.reasons,
	.links {
		display: grid;
		gap: 6px;
		margin: 0;
		padding-left: 18px;
	}
	ul.small {
		margin: 0;
		padding-left: 18px;
	}
	.evidence-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
		margin-top: var(--space-1);
	}
	.evidence-table caption {
		text-align: left;
		font-weight: 600;
		padding-bottom: 6px;
	}
	.evidence-table th,
	.evidence-table td {
		padding: 6px 8px;
		border-bottom: 1px solid var(--line);
		text-align: left;
		vertical-align: top;
	}
	@media (max-width: 767px) {
		.evidence-table {
			display: block;
			overflow-x: auto;
		}
	}
</style>
