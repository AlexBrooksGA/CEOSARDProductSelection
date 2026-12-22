<script lang="ts">
	import { art, lesson } from './links';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const parts = ['The pivot stays in one place.', 'The pipe turns and sprays water.', 'The spray misses the corners.'];
</script>

<section class="stage night sprinkler">
	<div class="backdrop">
		<Picture width={2600} height={1313} focus={{ x: 2096, y: 1128 }} eager
			after={{ src: 'plane-pivot.webp', small: 'plane-pivot-small.webp', alt: 'The middle of the same field, closer. A long pipe on wheels runs from a small platform at the centre, over dark curved wheel tracks in the crop.' }} />
	</div>
	<Bar step="sprinkler" {discover} />
	<figure class="above">
		<img src={art('pivot-above.webp')} width="478" height="478" alt="Drawing of the round field from above. A pipe reaches from the pivot in the centre to the edge, and an arrow shows it turning clockwise." />
		<figcaption>
			<span class="label">View from above</span>
			<ol>{#each parts as part, i (part)}<li><b>{i + 1}</b>{part}</li>{/each}</ol>
		</figcaption>
	</figure>
	<div class="frame words">
		<h1 class="huge">A sprinkler draws the <em>circle.</em></h1>
		<p class="big">That thin line is a water pipe nearly 400 metres long. It swings round like a clock hand. Each dark ring is a wheel track.</p>
		<div class="job">
			<p class="tag">The job behind this</p>
			<p><strong>Irrigation engineer.</strong> Works out how much water a field needs, and how to get it there.</p>
		</div>
		<div class="actions"><a class="pill" href={lesson('wonder')}>So now I’m wondering… →</a></div>
	</div>
	<p class="credit">Photo from a plane · 16 June 2023</p>
</section>

<style>
	.sprinkler { display: grid; grid-template-rows: auto 1fr; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --fx: 0.796; --fy: 0.858; --shade: linear-gradient(90deg, #041d2cf7 0%, #041d2cd9 32%, #041d2c00 62%), linear-gradient(180deg, #021625cc 0, #02162500 17%); }
	.above { position: absolute; z-index: 2; top: 94px; right: 28px; width: clamp(390px, 32.5vw, 580px); display: grid; grid-template-columns: 26% 1fr; align-items: center; gap: 24px; padding: 13px 22px; border-radius: 12px; background: #041d2cf2; }
	.above img { height: auto; border-radius: 4px; }
	.above figcaption { margin: 0; padding-left: 24px; border-left: 1px solid #ffffff3b; color: #fff; font-size: clamp(0.82rem, 0.88vw, 1rem); }
	.label { font: 0.76em var(--font-mono); letter-spacing: 0.06em; text-transform: uppercase; color: var(--gold); }
	ol { display: grid; gap: 11px; margin: 9px 0 0; padding: 0; list-style: none; }
	li { display: flex; align-items: center; gap: 10px; }
	li b { flex: none; display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: var(--gold); color: #041d2c; font-size: 0.85em; }
	.words { position: relative; display: flex; flex-direction: column; padding-block: clamp(10px, 4svh, 40px) clamp(22px, 5svh, 44px); }
	.sprinkler h1 { text-wrap: wrap; max-width: 5.2em; margin-left: -0.05em; font-size: clamp(3.1rem, min(7vw, 12.4svh), 8.4rem); line-height: 0.97; }
	.big { max-width: 23.2em; margin-top: clamp(18px, 4svh, 36px); color: #fff; font-size: clamp(1.2rem, 1.56vw, 1.75rem); line-height: 1.36; }
	.job { max-width: 28em; margin-top: clamp(18px, 3svh, 28px); }
	.actions { margin-top: auto; padding-top: 24px; }
	.pill { min-height: 64px; }
	.credit { position: absolute; right: 28px; bottom: 20px; }
	@media (max-width: 1150px) and (min-width: 901px) {
		.above { width: 350px; }
	}
	@media (max-width: 900px) {
		.backdrop { inset: 0 0 auto; height: min(46svh, 400px); }
		.backdrop :global(.picture) { --fx: 0.7; --fy: 0.62; --shade: linear-gradient(0deg, #041d2c, #041d2c00 34%), linear-gradient(180deg, #021625cc, #02162500 22%); }
		.words { padding-top: min(34svh, 290px); }
		.sprinkler h1 { font-size: clamp(3rem, 15.5vw, 6rem); }
		.above { position: static; order: 3; width: auto; margin: 0 16px 22px; grid-template-columns: 34% 1fr; gap: 14px; padding: 12px; background: #0a2738; }
		.above figcaption { padding-left: 14px; }
		.credit { top: 60px; bottom: auto; right: auto; left: 16px; font-size: 0.8rem; }
	}
</style>
