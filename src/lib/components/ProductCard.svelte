<script lang="ts">
	import { accessAction, compactFact, coverageFact, observationPeriodFact, isMimRecord, revisitFact, spatialFact } from '$lib/domain/facts';
	import type { PresentedResult } from '$lib/domain/presentation';
	import { app } from '$lib/state/app.svelte';
	import MimMark from './MimMark.svelte';
	import AgencyMark from './AgencyMark.svelte';
	import AssessmentBadge from './AssessmentBadge.svelte';
	import ExternalLink from './ExternalLink.svelte';
	import FactList from './FactList.svelte';
	import FamilyMark from './FamilyMark.svelte';

	let { item, showReasons }: { item: PresentedResult; showReasons: boolean } = $props();
	const store = app();
	let product = $derived(item.result.product);
	let shortlisted = $derived(store.explorer.shortlist.includes(product.id));
	let access = $derived(accessAction(product));
	let prov = $derived(store.provenanceFor(product.id));
	let archive = $derived.by(() => {
		const summary = store.mimSummaries[product.id];
		const period = observationPeriodFact(product, summary);
		if (!period.mim || !summary || summary.missions.length < 2) return period;
		const launches = summary.missions.flatMap(m => m.launch_date ? [m.launch_date.slice(0,4)] : []).sort();
		return { label: 'Mission launches', value: [...new Set([launches[0], launches.at(-1)])].join('–'), mim: true, basis: 'Archive unconfirmed' };
	});
	let facts = $derived([spatialFact(product, prov), revisitFact(product, prov)].map(fact => {
		const short = compactFact(fact);
		const value = short.value
			?.replace('14 days on the same track', '14 days · same track')
			.replace('6 days with two satellites, 12 days with one (same track)', '6 days (2 satellites), 12 days (1)')
			.replace('12-day orbital repeat. Acquisition interval depends on the imaging plan.', '12-day orbit · varies by plan')
			.replace('Variable ISS orbit. Average 10 days at 30° latitude or 12 days at 15° latitude for viewing angles up to 25°.', '10–12 days at selected latitudes')
			.replace('5 m blue, green, red and NIR. 10 m aqua, yellow and red edge. 80 m SWIR in the extended product.', '5–10 m · extended SWIR 80 m')
			.replace('100 m, 333 m and 1 km in CEOS assessed name; provider page currently says 100 m, 300 m and 1 km', '100 m to 1 km · check series')
			.replace('Mode-dependent assessed family: 6–50 m across StripMap/ScanSAR variants', '6–50 m by mode')
			.replace('Submitted examples include 5 m SMORT and 1.25 m SLORT. Confirm the ordered mode.', '5 m or 1.25 m samples')
			.replace('10 m in the Fine-mode sample. Other modes unconfirmed.', '10 m Fine sample')
			.replace(' (output grid unconfirmed)', ' · grid unconfirmed') ?? null;
		return { ...short, value, label: fact.label === 'Nominal revisit' ? 'Revisit' : fact.label === 'Spatial resolution' ? 'Resolution' : fact.label };
	}));
	let coverage = $derived(compactFact(coverageFact(product, prov)));
	let period = $derived(compactFact(archive));
	let titleId = $derived(`card-${product.id.replace(/[^a-z0-9-]/gi, '-')}`);
</script>

<article class="card" class:selected={shortlisted} aria-labelledby={titleId}>
	<div class="card-body">
		<div class="card-top">
			<FamilyMark compact family={product.product_family} />
			<AgencyMark {product} />
		</div>
		<h3 id={titleId} class="card-title"><a href={store.href(`/products/${encodeURIComponent(product.id)}`)}>{product.product_name}</a></h3>
		<p class="small secondary">
			{product.provider ?? 'Provider not reported'}{#if isMimRecord(product)} · <span class="badge info">MIM record</span>{/if}
		</p>
		<div class="row badges"><AssessmentBadge {product} showPfs={false} /></div>
		<FactList {facts} compact />
		<dl class="extent">
			<div><dt>Coverage</dt><dd>{coverage.value?.startsWith('Commercial processing;') ? 'Unconfirmed' : coverage.value ?? 'Unconfirmed'}{#if coverage.mim}<MimMark />{/if}</dd></div>
			<div><dt>{period.mim ? period.label : 'Archive'}</dt><dd>{period.value ?? 'Unconfirmed'}{#if period.mim}<MimMark /> · archive unconfirmed{/if}</dd></div>
		</dl>
		{#if showReasons}
			<div class="reasons">
				<p class="small"><strong>Why shown:</strong> {item.headline}</p>
				{#if item.reasons.length}
					<ul class="reason-list small">
						{#each item.reasons as reason (reason.name)}
							<li><span class="state {reason.state}">{reason.state === 'met' ? '✓' : reason.state === 'outside' ? '△' : '?'}</span> {reason.text}</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>
	<div class="card-actions">
		<a class="button small details" href={store.href(`/products/${encodeURIComponent(product.id)}`)}>Details<span class="visually-hidden"> for {product.product_name}</span></a>
		<button type="button" class="button small" aria-label="{shortlisted ? 'Remove from shortlist' : 'Add to shortlist'} {product.product_name}" aria-pressed={shortlisted} onclick={() => store.toggleShortlist(product.id)}>
			{shortlisted ? '✓ Shortlist' : '+ Shortlist'}<span class="visually-hidden"> {product.product_name}</span>
		</button>
		{#if access.url}
			<ExternalLink href={access.url} class="button small primary">{access.label}<span class="visually-hidden"> for {product.product_name}</span></ExternalLink>
		{:else}
			<span class="small muted">No access link recorded</span>
		{/if}
		{#if access.fallback && access.url}<p class="hint">{access.explanation}</p>{/if}
	</div>
</article>

<style>
	.extent { display: grid; grid-row: span 2; grid-template-rows: subgrid; gap: 2px; margin: 0; font-size: .84rem; line-height: 1.3; color: var(--text-secondary); align-content: start; }
	.extent div { display: grid; grid-template-columns: minmax(74px, 24%) minmax(0, 1fr); gap: 8px; }
	.extent dt { font-weight: 600; }
	.extent dd { margin: 0; text-align: left; overflow-wrap: anywhere; }
	.card-top :global(.family-mark) { line-height: 1.2; }
	
	.card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: subgrid;
		grid-row: span 10;
		row-gap: 0;
		min-width: 0;
		padding: 0 0.75rem 0.75rem;
		background: var(--panel);
		border: 1px solid var(--line);
		border-top: 3px solid var(--line-strong);
		border-radius: var(--radius-card);
		transition: box-shadow 0.15s ease, border-color 0.15s ease;
	}
	.card-body {
		position: relative;
		display: grid;
		grid-template-rows: subgrid;
		grid-row: span 9;
		row-gap: 6px;
		margin-inline: -0.75rem;
		padding: 0.75rem;
	}
	.card-title a::after { content: ''; position: absolute; inset: 0; border-radius: var(--radius-card); }
	.card-title a:focus-visible::after { outline: 2px solid var(--accent); }
	.card:hover {
		box-shadow: var(--shadow-hover);
		border-color: var(--line-strong);
	}
	.card.selected {
		border-color: var(--accent);
		box-shadow: 0 0 0 1px var(--accent);
	}
	.card-top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 8px;
	}
	.card-title {
		font-size: 1.05rem;
		line-height: 1.3;
	}
	.card-title a {
		color: var(--text);
		text-decoration: none;
	}
	.card-title a:hover {
		text-decoration: underline;
	}
	.badges {
		gap: 6px;
	}
	.reasons {
		padding: 8px 10px;
		border-left: 3px solid var(--line-strong);
		background: var(--panel-subtle);
		border-radius: 0 var(--radius-control) var(--radius-control) 0;
	}
	.reason-list {
		margin: 4px 0 0;
		padding-left: 0;
		list-style: none;
		display: grid;
		gap: 2px;
		color: var(--text-secondary);
	}
	.card-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		grid-row: 10;
		align-content: start;
		padding-top: 10px;
		border-top: 1px solid var(--line);
	}
	.card-actions :global(.button) {
		flex: 1 0 auto;
		padding-inline: 3px;
		border-radius: var(--radius-pill);
		gap: 3px;
		white-space: nowrap;
		text-align: center;
	}
	.card-actions .details { background: var(--accent-soft); border-color: var(--accent); color: var(--accent-text); }
	.card-actions .details:hover { background: var(--accent); color: var(--on-accent); }
	
	.card-actions .muted { white-space: normal; }
	.card-actions .hint { flex-basis: 100%; }
	.card-top :global(.family-mark) { min-width: 0; overflow-wrap: anywhere; }
	.card-top :global(.family-icon) { white-space: nowrap; flex-shrink: 0; }
</style>
