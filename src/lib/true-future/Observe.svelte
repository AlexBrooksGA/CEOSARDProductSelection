<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Step } from './journey';
	import { art } from './links';
	import Explanation from './Explanation.svelte';
	let zoom = $state(2);
	const shades = ['#0a4f6b', '#3c8a9d', '#a1d9df', '#f5fdff'];
	const sample = [1,2,3,2, 1,3,2,0, 2,2,0,0, 3,1,0,0];
	let { step, heading }: { step: Step; heading: Snippet } = $props();
</script>

{#if step === 'satellite-basics'}
	{@render heading()}
	<Explanation kind={step} />
{:else}
	<svg class="scene" preserveAspectRatio="xMaxYMid slice" viewBox="0 90 1646 784" role="img" aria-label="Spiralling sea ice off East Greenland. Gold brackets mark the swirl.">
		<image href={art('greenland.webp')} width="1646" height="1097" />
		<g transform="translate(1239 446) scale(1.65)">
			<path d="M-34 -54H-50Q-66 -54 -66 -38V-22M34 -54H50Q66 -54 66 -38V-22M-34 54H-50Q-66 54 -66 38V22M34 54H50Q66 54 66 38V22" />
			<rect class="label" x="-89" y="68" width="178" height="34" rx="16" />
			<text y="91">Follow the spiral</text>
		</g>
	</svg>
	<div class="hero">
		<div class="copy">
			{@render heading()}
			<p>Sea ice traces a spiral in the water. If you zoom in, will you be able to count every piece?</p>
			<div class="zoom">
				<label>
					<strong>What changes when you zoom in?</strong>
					<span>4 × 4 pixels · {zoom}× zoom</span>
					<input type="range" min="1" max="4" bind:value={zoom} aria-label="Pixel zoom" aria-valuetext={zoom + ' times'} />
				</label>
				<div class="sample" role="img" aria-label="The same 16 squares of sea and ice at every zoom level" style:width={zoom * 25 + '%'}>
					{#each sample as pixel}<i style:background={shades[pixel]}></i>{/each}
				</div>
			</div>
		</div>
		<p class="credit">East Greenland · Terra MODIS, 4 June 2024 · NASA Earth Observatory</p>
	</div>
{/if}

<style>
	.zoom { display: grid; grid-template-columns: minmax(0, 1fr) min(34%, 116px); align-items: center; padding: 16px; background: #0a2738; border-radius: var(--radius-panel); gap: 16px; font-size: 1rem; }
	.zoom label { display: grid; min-width: 0; gap: 5px; }
	.zoom span { font: .875rem var(--font-mono); color: var(--gold); }
	.zoom input { width: 100%; accent-color: var(--gold); height: 36px; margin: 0; cursor: pointer; }
	.sample { justify-self: center; display: grid; grid-template-columns: repeat(4, 1fr); aspect-ratio: 1; gap: 1px; }
	.scene { position: absolute; z-index: -2; inset: 0; display: block; width: 100%; height: 100%; }
	g { stroke: var(--gold); stroke-width: 3px; fill: none; filter: drop-shadow(0 1px 2px #00121c) drop-shadow(0 -1px 1px #00121c); }
	.label, text { stroke: none; fill: #061e2e; }
	text { fill: white; font-size: 17px; font-weight: 600; text-anchor: middle; }
	.hero::before {
		content: ''; position: absolute; inset: 0; z-index: -1;
		background: linear-gradient(180deg, #021825d9, transparent 17%), linear-gradient(90deg, #021825 4%, #021825f5 31%, #021825b8 47%, transparent 69%),
			linear-gradient(0deg, #021825ed, transparent 29%);
	}
	.hero { display: flex; justify-content: space-between; align-items: end; gap: 18px; }
	.hero .copy { max-width: 44rem; width: 48%; gap: 26px; }
	.hero .copy :global(h1) { font-size: clamp(3rem, min(7vw, 14svh), 7.4rem); }
	.credit { flex: none; }
	@media (max-width: 1050px) {
		.scene { position: static; width: 100%; height: auto; aspect-ratio: 1.55; border-radius: 12px; }
		.hero::before { display: none; }
		.hero { display: contents; }
		.hero .copy { width: 100%; max-width: none; display: contents; font-size: 1.15rem; }
		.hero :global(.heading) { order: -2; }
		.hero p { order: -1; }
		.hero .credit { order: 1; align-self: start; }
	}
	@media (max-width: 510px) {
		.scene { aspect-ratio: 1; }
	}
</style>
