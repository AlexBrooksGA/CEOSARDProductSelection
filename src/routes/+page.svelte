<script lang="ts">
	import CollectionHeader from '$lib/components/purpose/CollectionHeader.svelte';
	import CriteriaPanel from '$lib/components/CriteriaPanel.svelte';
	import ProfilesDialog from '$lib/components/ProfilesDialog.svelte';
	import ResultsList from '$lib/components/ResultsList.svelte';
	import Opening from '$lib/components/purpose/Opening.svelte';
	import Ways from '$lib/components/purpose/Ways.svelte';
	import StudyResults from '$lib/components/purpose/StudyResults.svelte';
	import PurposeJourney from '$lib/components/purpose/PurposeJourney.svelte';
	import PurposeSummary from '$lib/components/purpose/PurposeSummary.svelte';
	import { ALL_FAMILIES } from '$lib/domain/filters';
	import { app } from '$lib/state/app.svelte';

	const store = app();
	let advanced = $state(false);
	let profilesOpen = $state(false);
	function focusResults() {
		// Land on the purpose summary so the applied context and Undo are seen first, then the results.
		const target = document.getElementById('purpose-summary-heading') ?? document.getElementById('results-heading');
		target?.focus({ preventScroll: true });
		(target?.closest('section') ?? target)?.scrollIntoView({ block: 'start' });
	}
	let unresolved = $derived(store.explorer.shortlist.filter((id) => !store.productsById[id]));
	// On narrow screens the criteria collapse so results come first; active restrictions stay visible above results.
	let criteriaOpen = $derived(store.isOpen('narrow-criteria', false));
	let activeCount = $derived(
		Object.keys(store.explorer.criteria).length + (store.explorer.search.trim() ? 1 : 0) + (store.explorer.family !== ALL_FAMILIES ? 1 : 0)
	);
</script>

<svelte:head>
	<title>Discover · CEOS-ARD Product Explorer</title>
</svelte:head>

{#if store.journeyOpen}
	{#if store.way === 'v2'}
		<PurposeJourney onapplied={focusResults} />
	{:else}
		<Opening method={store.way} />
	{/if}
{:else}
	{#if store.collection}<CollectionHeader collection={store.collection} bind:advanced />{/if}
	<div class="frame page" class:collection={!!store.collection}>
		{#if !store.collection}
			<header class="page-head">
				<div class="spread">
					<button class="button plain" onclick={() => store.explore('themes')}>← All themes</button>
					<Ways />
				</div>
				{#if store.discovery}
					<h1 id="study-heading" tabindex="-1">{store.discovery}</h1>
					<p class="lede">
						Browse the catalogue and compare specifications. This pilot has no verified product recommendation for {store.discovery.toLowerCase()}. Check
						each dataset’s measurement and coverage before use.
					</p>
					<div class="row">
						<button class="button small" onclick={() => store.begin('env')}>Edit environment</button>
						{#if store.undo}<button class="button small plain" onclick={() => store.undoLast()}>Undo</button>{/if}
						<a class="small" href="https://database.eohandbook.com/" target="_blank" rel="noreferrer">Explore the CEOS Database ↗</a>
					</div>
				{:else if store.study}
					<StudyResults />
				{:else}
					<h1>Find CEOS-ARD data products</h1>
					<p class="lede">
						Browse Earth observation data products assessed against a CEOS Analysis Ready Data (CEOS-ARD) Product Family Specification (PFS). Add optional
						screening criteria, open details and evidence, and shortlist candidates to compare. Assessment does not certify suitability for your
						application.
					</p>
				{/if}
			</header>{/if}

		{#if store.urlIssues.length}
			<div class="notice warn" role="status">
				<p><strong>Some link settings could not be used.</strong></p>
				<ul>
					{#each store.urlIssues as issue (issue)}<li>{issue}</li>{/each}
				</ul>
			</div>
		{/if}

		<div class="discover" class:wide={!!store.collection && !advanced}>
			{#if !store.collection || advanced}
				<aside class="criteria panel" class:collapsed={!store.collection && !criteriaOpen} aria-label="Search and criteria">
					{#if !store.collection}
						<button
							type="button"
							class="button criteria-toggle"
							aria-expanded={criteriaOpen}
							aria-controls="criteria-body"
							onclick={() => store.setOpen('narrow-criteria', !criteriaOpen)}
						>
							Search, criteria and profiles{activeCount ? ` (${activeCount} active)` : ''}
						</button>
					{/if}
					<div id="criteria-body" class="criteria-body">
						<CriteriaPanel onopenprofiles={() => (profilesOpen = true)} />
					</div>
				</aside>{/if}
			<section class="results-area" aria-labelledby="results-heading">
				{#if !store.collection && !store.study && !store.discovery}<PurposeSummary />{/if}
				<ResultsList />
				<div class="shortlist-bar panel-subtle spread">
					<p>
						<strong>{store.explorer.shortlist.length}</strong> on your shortlist{#if store.explorer.compare.length}, {store.explorer.compare.length} chosen to
							compare{/if}.
						{#if unresolved.length}<span class="small secondary">{unresolved.length} shortlisted record(s) are not currently loaded.</span>{/if}
					</p>
					<a class="button primary" href={store.href('/shortlist')}>Shortlist &amp; compare</a>
				</div>
			</section>
		</div>
	</div>
{/if}
<ProfilesDialog bind:open={profilesOpen} />

<style>
	.page.collection {
		padding-top: 0;
	}
	.discover.wide {
		grid-template-columns: minmax(0, 1fr);
	}
	/* Preserve the original eyebrow baseline on the 8 px grid. */
	.page-head > .spread {
		min-height: calc(32px + 1.2 * 12px);
	}
	.discover {
		display: grid;
		grid-template-columns: minmax(280px, 21.25rem) minmax(0, 1fr);
		gap: var(--space-4);
		align-items: start;
	}
	.criteria {
		position: sticky;
		top: calc(var(--nav-height) + 12px);
		max-height: calc(100vh - var(--nav-height) - 24px);
		overflow: auto;
	}
	.results-area {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3);
		min-width: 0;
	}
	.criteria-toggle {
		display: none;
		width: 100%;
		justify-content: space-between;
	}
	@media (max-width: 960px) {
		.discover {
			grid-template-columns: minmax(0, 1fr);
		}
		.criteria {
			position: static;
			max-height: none;
		}
		.criteria-toggle {
			display: inline-flex;
		}
		.criteria-body {
			margin-top: var(--space-2);
		}
		.collapsed .criteria-body {
			display: none;
		}
	}
	ul {
		margin: 0;
		padding-left: 18px;
	}
</style>
