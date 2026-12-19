<script lang="ts">
	import { conciseBasis, type Fact } from '$lib/domain/facts';
	import MimMark from './MimMark.svelte';
	let { facts, compact = false }: { facts: Fact[]; compact?: boolean } = $props();
</script>

<dl class="facts" class:compact>
	{#each facts as fact (fact.label)}
		<div class="fact">
			<dt>{fact.label}</dt>
			<dd>
				{#if fact.value}{fact.value}{#if fact.mim}<MimMark />{/if}{:else}<span class="missing">{compact ? 'Unconfirmed' : fact.missing?.text ?? 'Not established in this catalogue'}</span>{/if}
				{#if compact ? fact.basis : conciseBasis(fact)}<span class="basis">{compact ? fact.basis : conciseBasis(fact)}</span>{/if}
				{#if fact.note && !compact}<span class="basis">{fact.note}</span>{/if}
			</dd>
		</div>
	{/each}
</dl>

<style>
	.compact dt { align-self: start; }
	.compact {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-row: span 2;
		grid-template-rows: subgrid;
		font-size: .875rem;
		line-height: 1.32;
		overflow-wrap: anywhere;
	}
</style>
