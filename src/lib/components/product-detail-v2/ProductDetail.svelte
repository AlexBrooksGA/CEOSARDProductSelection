<script lang="ts">
	import ExternalLink from '$lib/components/ExternalLink.svelte';
	import FactList from '$lib/components/FactList.svelte';
	import PurposeChecks from '$lib/components/purpose/PurposeChecks.svelte';
	import CqasMonitoring from '$lib/components/cqas/CqasMonitoring.svelte';
	import CqasV3Section from '$lib/components/cqas/CqasV3Section.svelte';
	import MimFootnote from '$lib/components/MimFootnote.svelte';
	import MimMark from '$lib/components/MimMark.svelte';
	import { mimFormatFill, mimInstrumentResolutionFill, mimSwathFill, sameUrl } from '$lib/domain/mim';
	import { guidanceStatus, purposeSentence } from '$lib/domain/purpose';
	import {
		accessAction, assessmentLabel, conciseBasis, type ProductLink,
		coverageFact,
		evidenceKindLabel,
		instrumentResolutionFact,
		isMimRecord,
		listFact,
		missingState,
		observationPeriodFact,
		outputEncodingFact,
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
	import { PROVENANCE_FIELD_ALIASES } from '$lib/domain/provenance';
	import { app } from '$lib/state/app.svelte';

	import type { Product, ProvenanceRow } from '$lib/domain/types';
	import type { MimDetails, MimSummary } from '$lib/domain/mim';
	import type { PresentedResult } from '$lib/domain/presentation';
	import type { Exclusion } from '$lib/domain/filters';
	import type { CqasReport } from '$lib/domain/cqas';
	import type { Series, Alerts } from '$lib/domain/cqas-sidecars';
	import type { ReportV3 } from '$lib/domain/cqas-v3';
	import { CEOS_ARD_URL } from '$lib/domain/guidance';
	import { conversion, headline } from './detail';
	import { imageUrl, sceneFor } from './images';
	import Sections from './Sections.svelte';
	import Missions from './Missions.svelte';
	import QualityReport from './QualityReport.svelte';
	import Fields from './Fields.svelte';
	import tick from '../../../../assets/product-detail-v2/other-tick.png';

	interface Props {
		product: Product;
		prov?: Record<string, ProvenanceRow>;
		presented: PresentedResult | null;
		outside: Exclusion[] | null;
		mim: MimDetails | null;
		mimSummary: MimSummary | null;
		recordId?: number | string;
		access: ReturnType<typeof accessAction> | null;
		links: ProductLink[];
		mimLinks: { label: string; url: string }[];
		shortlisted: boolean;
		compared: boolean;
		cqas: CqasReport | null;
		reports: ReportV3[];
		series: Series[];
		alerts: Alerts[];
		checkedDates: string[];
		evidenceFields: [string, string][];
	}

	let { product, prov, presented, outside, mim, mimSummary, recordId, access, links, mimLinks,
		shortlisted, compared, cqas, reports, series, alerts, checkedDates, evidenceFields }: Props = $props();
	const store = app();
	let status = $derived(assessmentLabel(product));
	let agency = $derived(product.agency || product.provider);
	let logo = $derived(agency && !isMimRecord(product) ? store.agencyMarks[agency] : null);
	let scene = $derived(sceneFor(product.id));
	let scale = $derived(conversion(product));
	let certification = $derived(mim?.product.certification);
	let monitoring = $derived(Boolean(series.length || alerts.length));
	let checks = $derived(Boolean(monitoring || reports.length || cqas));
	let resourcesList = $derived(links.filter((l,i) => links.findIndex(t => sameUrl(t.url,l.url)) === i));
	let extraLinks = $derived(mimLinks.filter((l,i) => mimLinks.findIndex(t => sameUrl(t.url,l.url)) === i && !sameUrl(l.url, access?.url)));
	let delivery = $derived(withMimFill(textFact(product, 'Delivery', 'data_format', prov), mimFormatFill(mimSummary)));
	let facts = $derived([spatialFact(product, prov), revisitFact(product, prov), observationPeriodFact(product, mimSummary), coverageFact(product, prov)]);
	let summary = $derived([
		textFact(product, 'Provider', 'provider', prov), delivery,
		listFact(product, 'Missions', 'missions'), textFact(product, 'Access terms', 'access_conditions', prov)
	]);
	let openData = $derived(['USGS provides Landsat data at no cost under its open data policy.',
		'Free and open access. The specification lists data services and storage paths.',
		'Sentinel data are available free of charge through Copernicus Data Space.'].includes(product.access_conditions ?? ''));
</script>

{#snippet record()}
	{#if recordId}
		<ExternalLink href="https://ceos-capabilities.org/product/{recordId}" class="button">
			<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
				<ellipse cx="12" cy="5" rx="9" ry="3" />
				<path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0" />
			</svg>
			View MIM record
		</ExternalLink>
	{/if}
{/snippet}

{#snippet resources()}
	{#if recordId}<span class="label">CEOS MIM · {recordId}</span>{@render record()}{/if}
	{#each resourcesList.filter(link => link.kind === 'sample') as sample (sample.url)}
		<ExternalLink href={sample.url}>{sample.label}</ExternalLink>
	{/each}
	<a href="#overview">Back to top</a>
{/snippet}

{#snippet mark()}
	{#if status.tone === 'assessed'}<img class="tick" src={tick} alt="" width="60" height="49" />{/if}
{/snippet}

{#snippet overview()}
	<header id="overview" class="hero panel" class:illustrated={!!scene}>
		<div class="intro">
			<div class="row meta">
				{#if logo}<img class="agency" class:monochrome={logo.monochrome} src={logo.url} alt="{agency} logo" />{/if}
				<span>{product.product_family ?? 'Family unknown'}</span>
				{#if isMimRecord(product)}<span class="badge info">MIM record</span>{/if}
				<span>{openData ? 'Open data' : access?.fallback ? access.label : 'Provider access'}</span>
			</div>
			<h1>{product.product_name}</h1>
			<div class="row actions">
				{#if access?.url}<ExternalLink href={access.url} class="button primary">{access.label}</ExternalLink>{/if}
				<button type="button" class="button" aria-pressed={shortlisted} onclick={() => store.toggleShortlist(product.id)}>{shortlisted ? '✓ On shortlist — remove' : 'Shortlist'}</button>
				<button type="button" class="button" aria-pressed={compared} onclick={() => store.toggleCompare(product.id)}>{compared ? '✓ In comparison — remove column' : 'Compare'}</button>
			</div>
			{#if access?.fallback}<p class="hint">{access.explanation}</p>{/if}
		</div>
		{#if scene}
			<figure>
				<img src={imageUrl(scene.file)} alt={scene.alt} width="922" height="888" />
				<figcaption><strong>{scene.caption}</strong>{scene.type} · <ExternalLink href={scene.source}>{scene.credit}</ExternalLink></figcaption>
			</figure>
		{/if}
	</header>
	{#if outside}<p class="notice warn">Outside current results · {outside.map(reason => reason.reason).join(' ')}</p>{/if}
	<div class="spread">
		<h2 class="label" id="facts-heading">Product characteristics</h2>
		<div class="mobile">{@render record()}</div>
	</div>
	<div class="panel characteristics">
		<div class="stats">
			{#each facts as fact, i (fact.label)}
				{@const { value, detail } = headline(fact)}
				<div>
					<span class="label">{['Resolution','Revisit','Archive','Coverage'][i]}</span>
					{#if value}
						<strong class:short={value.length < 18}>{value}{#if fact.mim}<MimMark />{/if}</strong>
						{#if detail}<small>{detail}</small>{/if}
						{#if conciseBasis(fact)}<small>{conciseBasis(fact)}</small>{/if}
					{:else}<span class="missing">{fact.missing?.text}</span>{/if}
					{#if fact.note}<small>{fact.note}</small>{/if}
				</div>
			{/each}
			<a class="stamp" href="#assessment-heading">
				{@render mark()}
				<span>{status.text}{#if status.tone === 'assessed' && product.ard_tier}<b>{product.ard_tier}</b>{/if}<small>View assessment</small></span>
			</a>
		</div>
		<dl class="summary">
			{#each summary as fact, i (fact.label)}
				<div><dt class="label">{fact.label}</dt><dd>
					{#if !fact.value}<span class="missing">{fact.missing?.text}</span>
					{:else if i === 1 || i === 2}<a href={i === 1 ? '#technical-heading' : '#mission'}>{fact.value}</a>
					{:else}{fact.value}{/if}{#if fact.mim}<MimMark />{/if}
				</dd></div>
			{/each}
		</dl>
	</div>
{/snippet}

{#snippet assessment()}
	<div class="spread">
		<h2 id="assessment-heading">CEOS-ARD assessment</h2>
		<ExternalLink href={CEOS_ARD_URL}>CEOS-ARD register</ExternalLink>
	</div>
	<div class="panel assessment">
		<div class="result" class:confirmed={status.tone === 'assessed'}>
			{@render mark()}
			<div><h3>{status.text}</h3><p>{product.ard_tier_notes ?? missingState(product, 'ard_tier_notes', prov).text}</p></div>
		</div>
		<div id="disclosure-detail-qualifications" class="stack">
			<Fields facts={[
				{ label: 'PFS and version', value: product.ceos_ard_pfs ?? ([product.pfs_type, product.pfs_version ?? certification?.spec_version].filter(Boolean).join(' ') || null), mim: !product.ceos_ard_pfs && !product.pfs_version && !!certification?.spec_version },
				textFact(product, isMimRecord(product) ? 'MIM product status' : 'Assessment level', 'ceos_ard_assessment_level', prov),
				{ label: 'Approval date', value: product.approval_date ?? certification?.approval_date ?? null, mim: !product.approval_date && !!certification?.approval_date },
				{ label: 'Assessed identity', value: product.ceos_ard_assessment_id ?? product.official_product_name ?? product.product_name },
				{ label: 'Processing version', value: null, missing: { kind: 'not-established', text: 'Not established in this catalogue. The PFS version identifies the specification.' } }
			]} />
			{#if product.official_product_name && product.official_product_name !== product.product_name}<p>{product.official_product_name}</p>{/if}
			<div class="row"><p class="small">
					{#if product.self_assessment_url || product.peer_review_url}
						{#if product.self_assessment_url}<ExternalLink href={product.self_assessment_url}>Self-assessment</ExternalLink>{/if}
						{#if product.self_assessment_url && product.peer_review_url} · {/if}
						{#if product.peer_review_url}<ExternalLink href={product.peer_review_url}>CEOS peer-review outcome</ExternalLink>{/if}
					{:else}<span class="missing">No assessment documents linked</span>{/if}
				</p>
					{#if mim?.product.certification?.review_url && !sameUrl(product.peer_review_url, mim.product.certification.review_url)}<ExternalLink href={mim.product.certification.review_url}>MIM review record</ExternalLink><MimMark />{/if}</div>
			{#if product.notes}<p class="small secondary">{product.notes}</p>{/if}
		</div>
	</div>
{/snippet}

{#snippet missions()}
	<h2 id="mission">Missions &amp; sensors</h2>
	<section class="panel stack" aria-labelledby="mission">
		<FactList facts={[listFact(product, 'Missions', 'missions'), listFact(product, 'Instruments', 'instruments'), instrumentClass(product, mimSummary), withMimFill(instrumentResolutionFact(product), mimInstrumentResolutionFill(mimSummary))]} />
		<p class="hint">Sensor resolution can differ from the delivered grid. Mission links alone do not establish which spacecraft supplied a scene.</p>
		{#if mim}<Missions details={mim} {product} />{/if}
	</section>
{/snippet}

{#snippet processing()}
	<h2 id="technical-heading">Format &amp; processing</h2>
	<section class="panel stack" aria-labelledby="technical-heading">
		<Fields facts={[
			textFact(product, 'Atmospheric or radiometric correction', 'atmospheric_correction', prov),
			textFact(product, 'Elevation model', 'elevation_model', prov),
			textFact(product, 'Coordinate reference system', 'coordinate_system', prov),
			withMimFill(textFact(product, 'Data format', 'data_format', prov), mimFormatFill(mimSummary)),
			outputEncodingFact(product, prov),
			radiometricBitDepthFact(product, prov),
			withMimFill(textFact(product, 'Swath width', 'swath_width', prov), mimSwathFill(mimSummary)),
			textFact(product, 'Operational status', 'operational_status', prov)
		]} />
		{#if product.product_update_frequency_display}<p>Product updates · {product.product_update_frequency_display}</p>{/if}
		{#if scale}
			<p><strong>{scale.bands}</strong> · Unitless. Exclude fill (0) before scaling valid pixels.</p>
			<p class="scale">Scale factor <b>{scale.scale}</b> · Offset <b>{scale.offset}</b> <ExternalLink href={scale.source}>USGS scale factor guide</ExternalLink></p>
		{:else if product.measurement_detail}
			<p>{product.measurement_detail} <ExternalLink href={prov?.measurement_detail?.source_url}>Source</ExternalLink></p>
		{/if}
	</section>
{/snippet}

{#snippet quality()}
	{#if reports.length}
		<div class="panel"><CqasV3Section monitoringHref={store.href('/monitoring')} {reports} /></div>
	{:else if cqas}
		<QualityReport report={cqas} {product} />
	{/if}
	{#if monitoring}
		<div class="panel" id={reports.length || cqas ? undefined : 'cqas'} tabindex="-1"><CqasMonitoring {series} {alerts} /></div>
	{/if}
	<section class="panel stack" aria-labelledby="quality-heading">
		<h2 id="quality-heading">Measured quality evidence</h2>
		<p><strong>{qualitySummary(product)}</strong></p>
		<p class="hint">Absent evidence does not mean poor quality. Provider-reported values are not assumed to be independent validation, and different metrics are not directly comparable.</p>
		<div id="disclosure-detail-quality">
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
		</div>
	</section>
	<section class="panel stack" aria-labelledby="requirements-heading">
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
{/snippet}

{#snippet sources()}
	<div class="panel stack" id="sources">
		<h2 id="links-heading">Documentation and samples</h2>
		{#if !resourcesList.length && !extraLinks.length}<p class="hint">No additional documentation or samples recorded.</p>{/if}
		{#if resourcesList.length}
			<ul class="links">{#each resourcesList as link (link.kind)}<li><ExternalLink href={link.url}>{link.label}</ExternalLink></li>{/each}</ul>
		{/if}
		{#if extraLinks.length}
			<ul class="links">{#each extraLinks as link (link.url)}<li><ExternalLink href={link.url}>{link.label}</ExternalLink><MimMark /></li>{/each}</ul>
		{/if}
		{#if access?.url}<p><ExternalLink href={access.url}>{access.label}</ExternalLink></p>{/if}
	</div>
	<section class="panel stack"><h2>Sources &amp; access</h2>
		<div id="disclosure-detail-provenance" class="stack">
			<FactList
				facts={[
					{ label: 'Record source', value: sourceLabel(product.source_type) },
					{ label: 'Catalogue sources last checked', value: checkedDates.length ? checkedDates.join(', ') : null, missing: { kind: 'not-established', text: isMimRecord(product) ? 'Retrieved from MIM; see the MIM status for load time' : 'No research-log dates' }, note: 'Checking dates are not observation or measurement dates.' },
					{ label: 'Stable identifier', value: product.id }
				]}
			/>
			{#if product.source_url && !sameUrl(product.source_url, CEOS_ARD_URL) && !sameUrl(product.source_url,access?.url)}<p class="small"><ExternalLink href={product.source_url}>Source record</ExternalLink></p>{/if}
			{#if prov}
				<table class="evidence-table">
					<caption>Field-level research log (selected fields)</caption>
					<thead><tr><th scope="col">Field</th><th scope="col">Evidence</th><th scope="col">Confidence</th><th scope="col">Checked</th></tr></thead>
					<tbody>
						{#each evidenceFields as [field, label] (field)}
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
		</div>
	</section>
	{#if (mim || mimSummary) && store.mimSource}<MimFootnote source={store.mimSource} />{/if}
{/snippet}

<div class="product-record">
	<Sections {resources} sections={[
		{ label: 'Overview', id: 'overview', content: overview },
		{ label: 'Assessment', id: 'assessment-heading', content: assessment },
		{ label: 'Missions & sensors', id: 'mission', content: missions },
		{ label: 'Format & processing', id: 'technical-heading', content: processing },
		{ label: checks ? 'C-QAS checks' : 'Quality', id: checks ? 'cqas' : 'quality-heading', content: quality },
		{ label: 'Sources', id: 'sources', content: sources }
	]} />
</div>

<style>
	.product-record { container: record / inline-size; }
	.hero { padding:0; overflow:hidden; }
	.illustrated { display:grid; grid-template-columns:minmax(0,1.36fr) minmax(0,1fr); }
	.intro { padding:clamp(20px,2vw,32px); align-self:center; }
	.meta { color:var(--text-secondary); font-size:.88rem; font-weight:600; }
	.meta span + span { border-left:1px solid var(--line-strong); padding-left:12px; }
	.agency { width:76px; height:40px; object-fit:contain; padding:3px; border-radius:4px; background:#fffdf8; }
	.agency.monochrome { background:transparent; filter:brightness(0); }
	:global([data-theme='dark']) .agency.monochrome { filter:brightness(0) invert(1); }
	h2:not(.label) { font-size:clamp(1.4rem,1.9vw,1.7rem); letter-spacing:-.025em; }
	h1 { font-size:clamp(2rem,2.7vw,2.65rem); line-height:1.08; letter-spacing:-.044em; text-wrap:balance; margin:18px 0 22px; }
	.actions { gap:9px; }
	.actions :global(.button) { font-size:.94rem; padding-inline:13px; }
	figure { margin:0; position:relative; min-height:245px; display:flex; align-items:end; isolation:isolate; }
	figure img { position:absolute; inset:0; height:100%; width:100%; object-fit:cover; z-index:-1; }
	figcaption { background:linear-gradient(transparent,rgba(4,18,32,.88) 38%); padding:55px 17px 16px; color:white; font-size:.8rem; width:100%; }
	figcaption strong { display:block; font-size:.93rem; margin-bottom:3px; }
	figcaption :global(a) { color:white; }
	.mobile { display:none; }
	.characteristics, .assessment { padding:0; }
	.stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,1.5fr); padding-block:18px; }
	.stats > div { display:flex; flex-direction:column; gap:5px; padding-inline:15px; border-right:1px solid var(--line); font-size:.94rem; }
	.stats .short { font-size:1.36rem; letter-spacing:-.03em; line-height:1.24; }
	.stats small { color:var(--text-secondary); font-size:.81rem; }
	.stamp { display:flex; align-items:center; padding:10px; gap:10px; font-size:.87rem; text-decoration:none; }
	.stamp b { display:block; font-size:1.05rem; }
	.stamp small { display:block; text-decoration:underline; }
	.tick { object-fit:contain; flex:none; }
	.summary { display:grid; grid-template-columns:1fr 1fr; border-top:1px solid var(--line); margin:0; padding:0 18px; }
	.summary > div { display:grid; grid-template-columns:104px 1fr; align-items:baseline; padding:12px 12px 12px 0; font-size:.93rem; }
	.summary > div:nth-child(n+3) { border-top:1px solid var(--line); }
	dd { margin:0; }
	.result { display:flex; align-items:center; gap:18px; padding:18px 20px; border-radius:var(--radius-panel) var(--radius-panel) 0 0; }
	.confirmed { background:var(--accent-soft); }
	#disclosure-detail-qualifications { padding:4px 20px 18px; }
	.scale { border-top:1px solid var(--line); padding-top:10px; }
	.scale b { font-family:var(--font-mono); margin-right:8px; }
	.evidence + .evidence { margin-top:12px; }
	ul { margin:0; padding-left:18px; }
	.evidence-table { width:100%; border-collapse:collapse; font-size:.88rem; }
	.evidence-table caption { text-align:left; font-weight:600; padding-bottom:6px; }
	.evidence-table :is(th, td) { padding:7px; border-bottom:1px solid var(--line); text-align:left; vertical-align:top; }
	@container record (max-width:1068px) {
		.stats { grid-template-columns:repeat(4,minmax(0,1fr)); padding-bottom:0; }
		.stats > div:last-of-type { border:none; }
		.stamp { grid-column:1/-1; border-top:1px solid var(--line); margin-top:14px; padding-left:18px; }
		.stamp :is(b,small) { display:inline; margin-left:8px; }
	}
	@container record (max-width:968px) { .mobile { display:block; } }
	@container record (max-width:728px) {
		.illustrated, .summary { grid-template-columns:minmax(0,1fr); }
		.summary > div + div { border-top:1px solid var(--line); }
		.stats { grid-template-columns:repeat(2,minmax(0,1fr)); row-gap:16px; }
		.stats > div:nth-child(even) { border:none; }
		.stamp { margin-top:0; }
		.evidence-table { display:block; overflow-x:auto; }
		.evidence-table :is(th,td) { min-width:8rem; }
		figure { min-height:215px; }
	}
	@container record (max-width:448px) {
		.summary > div { grid-template-columns:1fr; gap:5px; }
		h1 { font-size:1.85rem; }
		.result { align-items:start; gap:10px; }
		.tick { width:44px; height:auto; }
		.actions :global(.primary) { width:100%; }
		.actions button { flex:auto; }
	}
</style>
