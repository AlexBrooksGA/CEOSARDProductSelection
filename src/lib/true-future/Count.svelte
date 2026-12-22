<script lang="ts">
	import { onMount } from 'svelte';
	import { art, lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	onMount(() => book.show('circles'));
</script>

<section class="stage paper count">
	<Bar step="count" {discover} />
	<div class="frame">
		<div class="top">
			<div>
				<p class="numbers" aria-hidden="true"><span>3</span><i>→</i><b>70+</b></p>
				<h1>3 round fields in 1975. More than 70 in 2023.</h1>
			</div>
			<div class="pair">
				{#each [['kansas-1975-small.webp', '1975', 'Kansas in 1975. Nearly every field is square.'], ['kansas-2023-small.webp', '2023, same 12 × 10 km', 'The same ground in 2023. Most green fields are round.']] as [src, label, alt] (src)}
					<figure><span class="crop"><img src={art(src!)} {alt} /></span><figcaption>{label}</figcaption></figure>
				{/each}
			</div>
		</div>
		<div class="notes">
			<section><h2>I noticed</h2><p>Most green fields were square in 1975. By 2023 most were round.</p></section>
			<section><h2>I think</h2><p>Farmers here switched to sprinklers that turn in a circle.</p></section>
			<section class="doubt"><h2>I would check</h2><p>The 1975 picture is much blurrier, so I could have missed some. I’d ask someone who farmed here then.</p></section>
		</div>
		<div class="actions">
			<a class="pill" href={lesson('share')}>Share what I found →</a>
			<a class="second" href={lesson('ask')}>Ask a new question</a>
		</div>
	</div>
</section>

<style>
	.count { display: grid; grid-template-rows: auto 1fr; }
	.count > .frame { display: flex; flex-direction: column; padding-bottom: clamp(24px, 5.2svh, 48px); }
	.top { display: grid; grid-template-columns: 1fr minmax(0, 40.3%); gap: 24px 40px; }
	.numbers { display: flex; align-items: center; gap: clamp(16px, 4.2vw, 80px); margin-left: -0.02em; font-weight: 600; font-size: clamp(5.6rem, min(13.6vw, 24svh), 16rem); line-height: 0.86; letter-spacing: -0.06em; }
	.numbers span { color: #a2977b; }
	.numbers i { font-style: normal; font-size: 0.8em; line-height: 1; color: var(--link); }
	.numbers b { font-weight: 600; color: var(--link); }
	.count h1 { text-wrap: wrap; margin-top: clamp(16px, 3.2svh, 30px); font-size: clamp(1.45rem, 1.87vw, 2.1rem); line-height: 1.2; letter-spacing: -0.035em; }
	.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding-top: 10px; }
	/* The 12 × 10 km that was counted is the north-west part of the 20 × 11 km pictures. */
	.crop { display: block; aspect-ratio: 1.2; border-radius: 12px; overflow: hidden; }
	.crop img { width: calc(100% * 2000 / 1200); max-width: none; }
	figcaption { margin-top: 8px; color: var(--ink); font-weight: 600; font-size: clamp(1rem, 1.25vw, 1.4rem); }
	.notes { display: grid; grid-template-columns: 1fr 1fr 1.25fr; gap: 24px 42px; margin-block: clamp(26px, 4.6svh, 44px) 24px; }
	section section { padding-top: 22px; border-top: 2px solid var(--rule); }
	h2 { color: var(--link); font-size: clamp(1.15rem, 1.44vw, 1.65rem); }
	.notes p { margin-top: 12px; color: var(--ink); font-weight: 500; font-size: clamp(1.35rem, 1.94vw, 2.2rem); line-height: 1.22; letter-spacing: -0.02em; }
	.notes .doubt { border-top: 5px solid var(--accent); }
	.notes .doubt p { font-size: clamp(1.5rem, 2.25vw, 2.6rem); line-height: 1.2; letter-spacing: -0.03em; }
	.actions { margin-top: auto; padding-top: 14px; }
	.pill { min-height: 64px; }
	@media (max-width: 900px) {
		.top, .notes { grid-template-columns: minmax(0, 1fr); }
		.numbers { font-size: clamp(5.4rem, 29vw, 11rem); }
	}
</style>
