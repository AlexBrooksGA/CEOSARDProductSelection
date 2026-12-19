<script lang="ts">
	import { isMimRecord } from '$lib/domain/facts';
	import { ICON_CREDIT } from '$lib/domain/mim';
	import type { Product } from '$lib/domain/types';
	import { app } from '$lib/state/app.svelte';

	let { product }: { product: Product } = $props();
	const store = app();
	let agency = $derived(product.agency || product.provider);
	let mark = $derived(agency ? store.agencyMarks[agency] : undefined);
	let visual = $derived(store.productVisuals[product.id]);
	let pinnedId = $state<string | null>(null);
	let pinned = $derived(pinnedId === product.id);
	let preview = $state(false);
	let credit = $derived(visual?.image && visual.credit
		? [visual.credit.rights_holder, visual.credit.license].filter(Boolean).join(', ')
		: ICON_CREDIT);
	let mission = $derived(visual ? (visual.acronym ?? 'Satellite') + (visual.mission_count > 1 ? ' · one of ' + visual.mission_count + ' missions' : '') : '');
	let wide = $derived(['JAXA', 'NRCan', 'NRCan/CSA', 'Geoscience Australia'].includes(agency ?? ''));
</script>

{#if !isMimRecord(product) && mark}
	{#snippet logo()}
		<span class="front" class:mono={mark.monochrome}>
			<img src={mark.url} alt="{agency} logo" loading="lazy" decoding="async" />
		</span>
	{/snippet}
	{#if visual}
		{#key product.id}
		<button type="button" class="agency-mark" class:wide class:flipped={pinned || preview}
			aria-label="{agency} logo · Show satellite {mission}" aria-pressed={pinned}
			title="{agency} · {mission} · CEOS MIM · {credit}"
			onpointerenter={event => preview = event.pointerType === 'mouse'}
			onpointerleave={() => preview = false}
			onclick={() => { preview = false; pinnedId = pinned ? null : product.id; }}>
			<span class="turn">
				{@render logo()}
				<span class="back" class:picture={!!visual.image}>
					<img src={visual.image ?? visual.icon} alt="" loading="lazy" decoding="async" />
				</span>
			</span>
		</button>
		{/key}
	{:else}
		<span class="agency-mark" class:wide title="{agency} — identity mark, no endorsement implied">{@render logo()}</span>
	{/if}
{/if}

<style>
	button.agency-mark {
		position: relative;
		z-index: 1;
		border: none;
		background: transparent;
		padding: 0;
		perspective: 400px;
		cursor: pointer;
	}
	.turn, .front, .back { display: block; width: 100%; height: 100%; }
	.turn { position: relative; transform-style: preserve-3d; transition: transform .38s ease; }
	.flipped .turn { transform: rotateY(180deg); }
	.front, .back { backface-visibility: hidden; }
	.back { position: absolute; inset: 0; transform: rotateY(180deg); }
	.back img { object-position: right center; }
	:global([data-theme='dark']) .back:not(.picture) img { filter: brightness(0) invert(1); }
	@media (prefers-reduced-motion: reduce) { .turn { transition: none; } }
	.agency-mark {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		flex: none;
		width: 72px;
		max-width: 42%;
		height: 34px;
	}
	.wide {
		width: 112px;
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		max-height: 32px;
		object-fit: contain;
		object-position: right center;
	}
	.mono img {
		filter: brightness(0);
	}
	:global([data-theme='dark']) .mono img {
		filter: brightness(0) invert(1);
	}
	/* Keep the original colours legible on dark panels. */
	:global([data-theme='dark']) .front:not(.mono) img {
		margin-left: auto; width: auto;
		max-width: 100%;
		background: #fffdf8;
		border-radius: 3px;
		object-position: center;
	}
</style>
