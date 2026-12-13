<script lang="ts">
	import { app } from '$lib/state/app.svelte';
	import { cases, sources, chair } from '$lib/domain/chair';
	import { advice, methods, label } from '$lib/domain/pilot';
	import { CRITERION_BY_NAME } from '$lib/domain/criteria';
	import type { CriterionName } from '$lib/domain/types';
	const store = app();
	const hidden = $derived.by(() => {
		const included = new Set(store.filtered);
		return store.available.filter((p) => !included.has(p));
	});
	let expanded = $state(false);
	function showProducts() {
		const heading = document.getElementById('catalogue-others');
		heading?.focus({ preventScroll: true });
		heading?.scrollIntoView({ block: 'start' });
	}
</script>

{#if store.study}
	{@const { method, answers: s } = store.study}
	{@const c = cases[s.subject!]}
	{@const a = advice(method, s)}
	<h1 id="study-heading" tabindex="-1">{c.name}</h1>
	<div class="row small secondary">{methods[method]} {s.task ? ' · ' + label('task', s.task) : ''} · Illustrative pilot {chair.version} · unreviewed</div>
	{#if s.subject === 'aquatic' && !store.curated.some((p) => p.product_family === 'Aquatic Reflectance' && p.ceos_ard_verified)}
		<p class="notice warn">
			<strong>No assessed Aquatic Reflectance record in the bundled catalogue.</strong> You can still compare specifications across other measurement families.
		</p>
	{:else if method === 'task'}
		<p class="notice">
			<strong>{s.output === 'inputs' ? 'Processing inputs' : 'Finished result gap'}</strong> · No verified finished {s.subject === 'forest'
				? 'forest change'
				: s.subject === 'wetland'
					? 'seasonal flooding'
					: 'mangrove'} layer in the pilot. {s.output === 'finished'
				? 'The alternatives below require processing.'
				: 'Plan classification and validation before use.'}
		</p>
	{/if}
	<p><strong>{a.priority}</strong> {a.check}</p>
	<p class="small">{a.action}</p>
	<div class="row">
		{#if store.alternatives.length}
			<button class="button primary" onclick={showProducts}>Browse other catalogue products ↓</button>
		{/if}
		<button class="button small" onclick={() => store.begin(method)}>Edit study</button>
		{#if s.subject === 'aquatic'}<a class="small" href="https://database.eohandbook.com/" rel="noreferrer" target="_blank">
				Explore the CEOS Database ↗
			</a>{/if}
		{#each Object.entries(store.explorer.criteria) as [key, value]}
			{#if value.mode === 'required'}<button class="button small" onclick={() => store.relax(key as CriterionName)}>
					Relax {CRITERION_BY_NAME[key as CriterionName].label.toLowerCase()} to Preferred
				</button>{/if}
		{/each}
		{#if store.undo}<button class="button small plain" onclick={() => store.undoLast()}>Undo: {store.undo.label}</button>{/if}
		<button class="button small plain" onclick={() => store.clearPurpose()}>Clear study, keep filters</button>
	</div>
	<details bind:open={expanded}>
		<summary>Worked example, sources and {hidden.length} filtered records</summary>
		<p>{c.example}</p>
		{#each Object.entries(sources) as [name, url]}<a href={url} target="_blank" rel="noreferrer">{name} ↗</a>{/each}
		{#if expanded}{#each hidden as p}<p>
					<a href={store.href('/products/' + encodeURIComponent(p.id))}>{p.product_name}</a> · {store
						.outsideReasons(p)
						?.map((x) => x.reason)
						.join(' ')}
				</p>{/each}{/if}
	</details>
{/if}

<style>
	h1:focus {
		outline: none;
	}
	summary {
		cursor: pointer;
		font-weight: 600;
		color: var(--accent-text);
		padding-block: 10px;
	}
	details {
		font-size: 14px;
	}
	details > a {
		display: block;
		padding-block: 6px;
	}
	details p {
		margin: 6px 0;
	}
</style>
