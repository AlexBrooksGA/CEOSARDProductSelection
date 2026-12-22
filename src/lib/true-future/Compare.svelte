<script lang="ts">
	/** The finished example: the same ground in two years. */
	import { onMount } from 'svelte';
	import { lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	let cut = $state(50);
	onMount(() => book.show('circles'));
</script>

<section class="stage night compare" style:--at={cut + '%'}>
	<div class="backdrop">
		<Picture width={2000} height={1125} focus={{ x: 1000, y: 562 }} eager stack bind:cut label="Move the line between 1975 and 2023"
			before={{ src: 'kansas-1975.webp', small: 'kansas-1975-small.webp', alt: 'Part of Kansas in 1975, blurred. Nearly every field is square.' }}
			after={{ src: 'kansas-2023.webp', small: 'kansas-2023-small.webp', alt: 'The same ground in 2023. Round green fields fill most of the squares.' }} />
		<span class="year one">1975</span>
		<span class="year two">2023</span>
	</div>
	<Bar step="compare" {discover} />
	<div class="frame words">
		<div>
			<h1>Were they always here?</h1>
			<p>Drag the line. The roads don’t move. What does?</p>
		</div>
		<a class="pill" href={lesson('count')}>Count the circles →</a>
	</div>
</section>

<style>
	.compare { display: grid; grid-template-rows: auto 1fr; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --knob: 49.5%; --shade: linear-gradient(180deg, #021625d9 0, #02162599 12%, #02162500 32%), linear-gradient(0deg, #021625f2 0, #021625b8 24%, #02162500 46%); }
	.year { position: absolute; top: clamp(78px, 9.6svh, 100px); padding-inline: 24px; font-size: clamp(2.8rem, 6vw, 7rem); font-weight: 600; line-height: 1; letter-spacing: -0.05em; text-shadow: 0 2px 26px #021524; pointer-events: none; }
	.one { right: calc(100% - var(--at)); }
	.two { left: var(--at); }
	.words { position: relative; align-self: end; display: flex; align-items: end; justify-content: space-between; gap: 24px; padding-bottom: clamp(24px, 6svh, 56px); pointer-events: none; }
	.compare h1 { text-wrap: wrap; max-width: 8.4em; margin-left: -0.04em; font-size: clamp(2.6rem, min(4.87vw, 8.8svh), 5.8rem); line-height: 0.98; }
	p { margin-top: 18px; color: #fff; font-size: clamp(1.15rem, 1.56vw, 1.75rem); }
	.pill { flex: none; min-height: 64px; pointer-events: auto; }
	@media (max-width: 760px) {
		.backdrop :global(.picture) { --shade: linear-gradient(180deg, #021625c4 0, #02162500 24%), linear-gradient(0deg, #041d2c 5%, #041d2cd9 26%, #02162500 46%); }
		.year { left: 16px; right: auto; padding: 3px 11px 5px; background: #041d2c; font-size: 2.2rem; text-shadow: none; }
		.one { top: calc(var(--at) - 56px); }
		.two { top: calc(var(--at) + 10px); }
		.words { display: grid; gap: 16px; }
		.compare h1 { font-size: 2rem; line-height: 1.06; }
		p { margin-top: 8px; font-size: 1.05rem; }
	}
</style>
