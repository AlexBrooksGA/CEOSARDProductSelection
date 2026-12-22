<script lang="ts">
	import { conciseBasis, type Fact } from '$lib/domain/facts';
	import MimMark from '../MimMark.svelte';

	let { facts }: { facts: Fact[] } = $props();
</script>

<dl>
	{#each facts as fact (fact.label)}
		<div>
			<dt class="label">{fact.label}</dt>
			<dd>
				{#if fact.value}{fact.value}{#if fact.mim}<MimMark />{/if}
				{:else}<span class="missing">{fact.missing?.text ?? 'Not established in this catalogue'}</span>{/if}
				{#if conciseBasis(fact)}<span class="basis">{conciseBasis(fact)}</span>{/if}
				{#if fact.note}<span class="basis">{fact.note}</span>{/if}
			</dd>
		</div>
	{/each}
</dl>

<style>
	dl, dd { margin:0; }
	div { display:grid; grid-template-columns:minmax(150px, 28%) 1fr; gap:18px; align-items:baseline; padding:11px 0; }
	div + div { border-top:1px solid var(--line); }
	@container record (min-width:1450px) {
		dl { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); column-gap:2rem; }
		div { grid-template-columns:10rem minmax(0,1fr); padding-block:0.85rem; }
		div:nth-child(2) { border-top:0; }
		div:last-child:nth-child(odd) { grid-column:1/-1; }
		dd { max-width:80ch; }
	}
	@media(max-width:600px) { div { grid-template-columns:1fr; gap:5px; } }
</style>
