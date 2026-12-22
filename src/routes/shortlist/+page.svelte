<script lang="ts">
	import { page } from '$app/state';
	import AssessmentBadge from '$lib/components/AssessmentBadge.svelte';
	import CompareTable from '$lib/components/CompareTable.svelte';
	import ExternalLink from '$lib/components/ExternalLink.svelte';
	import PurposeChecks from '$lib/components/purpose/PurposeChecks.svelte';
	import PurposeSummary from '$lib/components/purpose/PurposeSummary.svelte';
	import { assumptions, contextLines, guidanceStatus, outputLabel, outputNote, purposeSentence, qualitativeNotes } from '$lib/domain/purpose';
	import { activeCriteria, describeCriterion } from '$lib/domain/criteria';
	import { accessAction } from '$lib/domain/facts';
	import { familyLabel } from '$lib/domain/guidance';
	import { SCOPE_LABELS } from '$lib/domain/profiles';
	import { COMPARE_MAX } from '$lib/domain/selection';
	import { buildSelectionSummary, noteNeedsReview } from '$lib/domain/summary';
	import { NOTE_MAX } from '$lib/state/session';
	import { SHARE_URL_SOFT_LIMIT } from '$lib/state/url';
	import { app } from '$lib/state/app.svelte';
	import type { Product } from '$lib/domain/types';

	const store = app();
	let explorer = $derived(store.explorer);
	let entries = $derived(explorer.shortlist.map((id) => ({ id, product: store.productsById[id] ?? null })));
	let compared = $derived(explorer.compare.map((id) => store.productsById[id]).filter((product): product is Product => Boolean(product)));
	let unresolvedCompared = $derived(explorer.compare.filter((id) => !store.productsById[id]));
	let criteria = $derived(activeCriteria(explorer.criteria));
	let managing = $state(false);
	let comparing = $derived(!managing && compared.length >= 2);
	let canCompareAll = $derived(entries.length >= 2 && entries.length <= COMPARE_MAX && entries.every(e => e.product));
	function compare(all = false) {
		if (all) store.patch(draft => { draft.compare = [...draft.shortlist]; });
		managing = false;
	}
	let copyStatus = $state('');
	let shareUrl = $derived(`${page.url.origin}${store.navigation('/shortlist', store.query, false)}`);
	let longUrl = $derived(shareUrl.length > SHARE_URL_SOFT_LIMIT);
	let anyUnresolvedMim = $derived(explorer.shortlist.some((id) => id.startsWith('mim-product:') && !store.productsById[id]));

	$effect(() => {
		void store.ensureProvenance(explorer.shortlist);
	});

	async function copy(text: string, label: string) {
		try {
			await navigator.clipboard.writeText(text);
			copyStatus = `${label} copied to the clipboard.`;
		} catch {
			// Fallback for browsers that block the async clipboard API.
			const area = document.createElement('textarea');
			area.value = text;
			area.setAttribute('readonly', '');
			area.style.position = 'fixed';
			area.style.opacity = '0';
			document.body.append(area);
			area.select();
			const ok = document.execCommand('copy');
			area.remove();
			copyStatus = ok ? `${label} copied to the clipboard.` : `Copying was blocked by the browser. Select and copy the ${label.toLowerCase()} manually.`;
		}
		store.announce(copyStatus);
	}

	async function copySummary() {
		await store.ensureProvenance(explorer.shortlist);
		const text = buildSelectionSummary({
			snapshot: new Date(),
			shareUrl,
			state: explorer,
			products: store.productsById,
			notes: store.session.notes,
			investigationNote: store.session.investigationNote,
			currentFingerprint: store.fingerprint,
			provenance: store.provenanceMap,
			unresolvedReason: (id) => store.unresolvedReason(id),
			cqasSummaries: store.cqasSummaries,
			mimSummaries: store.mimSummaries,
			mimSource: store.mimSource,
			purpose: store.purposeAnswers
				? {
						sentence: purposeSentence(store.purposeAnswers, store.guidance, { includePrivate: store.purposeContext?.kind === 'ok' && store.purposeContext.source === 'session' }),
						statusLabel: guidanceStatus(store.guidance, store.purposeAnswers).label,
						guidance: store.guidance,
						source: store.purposeContext?.kind === 'ok' ? store.purposeContext.source : 'link',
						output: outputLabel(store.purposeAnswers, store.guidance),
						userNotes: store.purposeContext?.kind === 'ok' && store.purposeContext.source === 'session' ? store.purposeAnswers.notes : '',
						area: contextLines(store.purposeAnswers, store.guidance).area,
						period: contextLines(store.purposeAnswers, store.guidance).period,
						assumptions: assumptions(store.guidance, store.purposeAnswers),
						notes: qualitativeNotes(store.purposeAnswers),
						outputNote: outputNote(store.guidance, store.purposeAnswers),
						checks: store.purposeChecks,
						outcome: (productId, checkId) => store.checkOutcome(productId, checkId),
						adjusted: store.purposeAdjusted
					}
				: null
		});
		await copy(text, 'Selection summary');
	}
</script>

<svelte:head>
	<title>Shortlist &amp; compare · CEOS-ARD Product Explorer</title>
</svelte:head>

<div class="frame page">
	<div class="row">
		<button class="button small" aria-pressed={!comparing} onclick={() => managing = true}>Shortlist ({entries.length})</button>
		<button class="button small" aria-pressed={comparing} disabled={compared.length < 2 && !canCompareAll} onclick={() => compare(compared.length < 2)}>Compare ({compared.length < 2 && canCompareAll ? entries.length : compared.length})</button>
	</div>
	<header class="spread">
		<h1>{comparing ? 'Compare datasets' : 'Your shortlist'}</h1>
		<div class="row">
			{#if comparing}
				<button class="button small" onclick={() => managing = true}>Change products</button>
			{:else if canCompareAll}
				<button class="button primary" onclick={() => compare(true)}>Compare all</button>
			{/if}
			<button class="button small" onclick={() => copy(shareUrl, 'Link')}>Share</button>
		</div>
	</header>
	{#if copyStatus}<p class="small" role="status">{copyStatus}</p>{/if}

	{#if store.urlIssues.length}
		<div class="notice warn" role="status"><p><strong>Some link settings could not be used.</strong></p><ul>{#each store.urlIssues as issue (issue)}<li>{issue}</li>{/each}</ul></div>
	{/if}

	{#if comparing}
		<CompareTable products={compared} />
	{:else}
	<PurposeSummary compact />

	<details class="panel" open={criteria.length > 0}><summary>Screening criteria ({criteria.length})</summary>
		<div class="spread">
			<h2 id="criteria-summary-heading">Current criteria</h2>
			<a class="button small" href={store.href('/')}>Edit in Discover</a>
		</div>
		<ul class="criteria-list small">
			<li>Catalogue scope: {SCOPE_LABELS[explorer.scope]}{explorer.includeMim ? ' · MIM records included' : ''}</li>
			<li>Measurement family: {familyLabel(explorer.family)}</li>
			{#if explorer.search.trim()}<li>Search: “{explorer.search.trim()}”</li>{/if}
			{#each criteria as [name, setting] (name)}<li>{describeCriterion(name, setting)}</li>{/each}
			{#if !criteria.length}<li>No screening criteria active</li>{/if}
			{#if store.activeProfile}<li>Profile: {store.activeProfile.name}{store.activeProfileModified ? ' (Modified)' : ''}</li>{/if}
		</ul>
		</details>
	<details class="panel"><summary>Investigation notes</summary>
		<div class="field">
			<label for="investigation-note">Investigation notes <span class="badge neutral">Does not filter results</span></label>
			<textarea
				id="investigation-note"
				maxlength={NOTE_MAX}
				placeholder="Your question, area or period of interest — kept for your record only."
				value={store.session.investigationNote}
				oninput={(event) => store.setInvestigationNote(event.currentTarget.value)}
			></textarea>
			<p class="hint">Typing a place or date here does not search for data. Notes stay in this browser tab's session and are not included in links.</p>
		</div>
	</details>

	<section class="stack" aria-labelledby="shortlist-heading">
		<div class="spread">
			<h2 id="shortlist-heading">Shortlisted products <span class="mono muted">({explorer.shortlist.length})</span></h2>
			<p class="small secondary">{explorer.compare.length} of {COMPARE_MAX} chosen to compare</p>
		</div>
		{#if anyUnresolvedMim && store.mimStatus.configured}
			<div class="notice">
				<p>Some shortlisted MIM records are not loaded in this session. Loading is deliberate and does not change your criteria.</p>
				<button type="button" class="button small" disabled={store.mimBusy} onclick={() => store.mimRequest('load')}>Load MIM products</button>
			</div>
		{/if}
		{#if !entries.length}
			<div class="notice">
				<p><strong>Your shortlist is empty.</strong> Use “Add to shortlist” on product cards or details pages in Discover.</p>
				<p><a href={store.href('/')}>Go to Discover</a></p>
			</div>
		{:else}
			{#if entries.length === 1}<p class="notice">Add at least one more product to compare. You can still open details and access links below.</p>{/if}
			<ol class="shortlist">
				{#each entries as entry (entry.id)}
					{@const product = entry.product}
					{@const note = store.noteFor(entry.id)}
					{@const review = noteNeedsReview(store.session.notes[entry.id], store.fingerprint)}
					{@const staleChecks = Object.values(store.session.purpose.checks[entry.id] ?? {}).some((record) => record.purpose !== explorer.purpose)}
					{@const inCompare = explorer.compare.includes(entry.id)}
					<li class="entry panel">
						<div class="entry-head">
							<div class="stack-tight">
								{#if product}
									<h3><a href={store.href(`/products/${encodeURIComponent(product.id)}`)}>{product.product_name}</a></h3>
									<p class="small secondary">{product.provider ?? 'Provider not reported'} · {familyLabel(product.product_family)} · <span class="mono">{product.id}</span></p>
									<div class="row"><AssessmentBadge {product} /></div>
									{@const outside = store.outsideReasons(product)}
									{#if outside}
										<p class="status outside"><strong>Outside current results:</strong> {outside.map((reason) => reason.reason).join(' ')}</p>
									{:else}
										{@const presented = store.presentProduct(product)}
										<p class="status"><strong>In current results:</strong> {presented.headline}</p>
									{/if}
								{:else}
									<h3>Record not available</h3>
									<p class="small"><span class="mono">{entry.id}</span> — {store.unresolvedReason(entry.id)}</p>
								{/if}
							</div>
							<div class="entry-actions">
								<button
									type="button"
									class="button small"
									aria-pressed={inCompare}
									disabled={!product || (!inCompare && explorer.compare.length >= COMPARE_MAX)}
									onclick={() => store.toggleCompare(entry.id)}
								>
									{inCompare ? '✓ Comparing' : 'Compare'}<span class="visually-hidden"> {product?.product_name ?? entry.id}</span>
								</button>
								{#if product}
									{@const access = accessAction(product)}
									{#if access.url}<ExternalLink href={access.url} class="button small plain">{access.label}</ExternalLink>{/if}
								{/if}
								<button type="button" class="button small plain" onclick={() => store.toggleShortlist(entry.id)}>Remove<span class="visually-hidden"> {product?.product_name ?? entry.id} from shortlist</span></button>
							</div>
						</div>
						{#if !inCompare && explorer.compare.length >= COMPARE_MAX && product}<p class="hint">Comparison is full ({COMPARE_MAX}). Remove a comparison column to compare this product; nothing is replaced automatically.</p>{/if}
						<details class="notes" open={store.isOpen(`notes:${entry.id}`, Boolean(note.rationale || note.openChecks || staleChecks))} ontoggle={(event) => store.setOpen(`notes:${entry.id}`, event.currentTarget.open)}>
							<summary>Notes for this product{review || staleChecks ? ' — review needed' : ''}</summary>
							{#if review}
								<p class="notice warn small">Review rationale: criteria changed since this note was written. <button type="button" class="button small plain" onclick={() => store.confirmNote(entry.id)}>Mark as reviewed</button></p>
							{/if}
							{#if staleChecks}
								<p class="notice warn small">Some of your check records were made for a different purpose. Review them under “Checks for your purpose”.</p>
							{/if}
							<div class="notes-grid">
								<div class="field">
									<label for="why-{entry.id}">Why retained</label>
									<textarea id="why-{entry.id}" maxlength={NOTE_MAX} value={note.rationale} oninput={(event) => store.setNote(entry.id, { rationale: event.currentTarget.value })}></textarea>
								</div>
								<div class="field">
									<label for="checks-{entry.id}">Open checks</label>
									<textarea id="checks-{entry.id}" maxlength={NOTE_MAX} value={note.openChecks} oninput={(event) => store.setNote(entry.id, { openChecks: event.currentTarget.value })}></textarea>
								</div>
							</div>
							<p class="hint">Does not filter results. Kept in this session only.</p>
							{#if product && store.purposeAnswers}
								<h4 class="checks-heading">Checks for your purpose</h4>
								<PurposeChecks {product} detailHref={store.href(`/products/${encodeURIComponent(product.id)}`)} compact />
							{/if}
						</details>
					</li>
				{/each}
			</ol>
		{/if}
	</section>

	{/if}
	{#if unresolvedCompared.length}<p class="notice warn">Unavailable comparison records remain on your shortlist. {unresolvedCompared.join(', ')}</p>{/if}
	<section class="panel stack" aria-labelledby="handoff-heading">
		<h2 id="handoff-heading">Keep or share this selection</h2>
		<p class="small secondary">
			The summary is a provisional decision record — product IDs, criteria, rationale, open checks, evidence links, known dates and a snapshot time. It is not an approval or quality certificate.
			Links reproduce selections and criteria, not an immutable catalogue or live availability.
		</p>
		<div class="row">
			<button type="button" class="button primary" onclick={copySummary}>Copy selection summary</button>
			<button type="button" class="button" onclick={() => copy(shareUrl, 'Link')}>Copy link</button>
		</div>
		{#if longUrl}<p class="notice warn small">This link is long ({shareUrl.length} characters) and may be cut off by some email or chat tools. Copy the selection summary as well.</p>{/if}
		<p class="small" role="status">{copyStatus}</p>
	</section>
</div>

<style>
	.page { gap: 16px; padding-top: 18px; }
	summary { cursor: pointer; font-weight: 600; }
	details[open] > summary { margin-bottom: 10px; }
	.criteria-list {
		margin: 0;
		padding-left: 18px;
		display: grid;
		gap: 2px;
	}
	.shortlist {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 38rem), 1fr));
		align-items: start;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.entry {
		display: grid;
		gap: 10px;
		padding: var(--space-2);
	}
	.entry-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--space-1);
	}
	.entry-head > div:first-child {
		flex: 1 1 360px;
	}
	.entry-head h3 a {
		color: var(--text);
	}
	.entry-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 6px;
	}
	.status {
		font-size: 0.9rem;
		color: var(--text-secondary);
	}
	.status.outside strong {
		color: var(--warn-fg);
	}
	.checks-heading {
		margin: var(--space-1) 0 6px;
		font-size: 0.95rem;
	}
	.notes summary {
		cursor: pointer;
		font-weight: 600;
		color: var(--accent-text);
		min-height: 32px;
	}
	.notes-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
		gap: var(--space-1);
		margin-top: 8px;
	}
	ul {
		margin: 0;
		padding-left: 18px;
	}
</style>
