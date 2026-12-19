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
	@media(max-width:600px) { div { grid-template-columns:1fr; gap:5px; } }
</style>
