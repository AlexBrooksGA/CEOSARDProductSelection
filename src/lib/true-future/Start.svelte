<script lang="ts">
	import { screens } from './journey';
	import { art, lesson } from './links';
	import { frame, patchA, pictures } from './palaw';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	let cut = $state(57);
</script>

<section class="stage night start">
	<div class="backdrop">
		<Picture {...frame} focus={patchA} eager bind:cut label="Move the line between 2010 and 2026"
			before={{ ...pictures[2010], alt: 'Palaw, Myanmar, in 2010. Pale fields fill the land between two river channels.' }}
			after={{ ...pictures[2026], alt: 'The same place in 2026. Dark green forest fills the land between the channels.' }} />
		<span class="year one" style:right={100 - cut + '%'}>2010</span>
		<span class="year two" style:left={cut + '%'}>2026</span>
	</div>
	<Bar step="start" {discover} />
	<div class="frame words">
		<p class="tag leaf">{screens.start.tag}</p>
		<h1 class="huge">Did the forest <em>come back?</em></h1>
		<div class="launch">
			<a class="pill" href={lesson('spot')}>Take the case →</a>
			<p>Only five minutes?<br /><a href={lesson('fields')}>Why are these fields round?</a></p>
		</div>
	</div>
	<nav class="ways" aria-label="Other ways in">
		<a href={lesson('ice')}>
			<img src={art('ice-radar-small.webp')} alt="" />
			<span><span class="tag sea">True Blue</span><strong>Could you count every piece of ice?</strong></span>
		</a>
		<a href={lesson('slope-site')}>
			<img src={art('gamanjunni-top.jpg')} alt="" />
			<span><span class="tag">Radar</span><strong>Is this mountain moving?</strong></span>
		</a>
		<a class="gold" href={lesson('bergen')}>
			<span><span class="tag">Youth Summit 2027</span><strong>Road to Bergen →</strong><span class="more">Bring a poster and one good question.</span></span>
		</a>
	</nav>
</section>

<style>
	.start { display: grid; grid-template-rows: auto 1fr auto; }
	.backdrop { position: absolute; inset: 0 0 var(--ways) 0; }
	.start { --ways: 164px; }
	.backdrop :global(.picture) {
		--fx: 0.57; --fy: 0.42; --zoom: 2100px; --knob: 42%;
		--shade: linear-gradient(90deg, #021625e0 0%, #021625a6 34%, #02162500 55%), linear-gradient(180deg, #02162599, #02162500 24%);
	}
	.year { position: absolute; top: 74px; padding-inline: 26px; font-size: clamp(2.4rem, 4.8vw, 5rem); font-weight: 600; letter-spacing: -0.05em; line-height: 1; text-shadow: 0 2px 26px #021524; pointer-events: none; }
	.words { position: relative; pointer-events: none; align-self: center; padding-block: 8px 32px; }
	.words a { pointer-events: auto; }
	h1 { max-width: 5.6em; margin: 14px 0 0 -0.04em; }
	.launch { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 26px; margin-top: clamp(22px, 4svh, 40px); }
	.launch p { color: #fff; font-size: 1.05rem; line-height: 1.4; }
	.ways { position: relative; display: grid; grid-template-columns: 1fr 1fr 1.05fr; min-height: var(--ways); background: #041d2c; padding-left: max(16px, calc((100% - var(--frame-width)) / 2)); }
	.ways a { display: flex; align-items: center; color: #fff; gap: 24px; padding-right: 18px; border-left: 1px solid #ffffff2b; }
	.ways a:first-child { border: 0; }
	.ways a:hover { text-decoration: none; background: #0d3247; }
	.ways img { align-self: stretch; width: 40%; max-width: 190px; height: var(--ways); object-fit: cover; }
	.ways a:nth-child(2) img { object-position: 40% 100%; }
	.ways strong { display: block; margin-top: 6px; font-size: clamp(1.15rem, 1.55vw, 1.6rem); line-height: 1.14; letter-spacing: -0.03em; }
	.ways .gold { color: #041d2c; background: var(--gold); border: 0; padding: 20px clamp(20px, 3vw, 48px); }
	.ways .gold:hover { background: #ffe6ab; }
	.gold strong { font-size: clamp(1.7rem, 2.4vw, 2.4rem); line-height: 1; letter-spacing: -0.045em; }
	.gold .tag { color: inherit; }
	.more { display: block; margin-top: 8px; font-weight: 400; }
	@media (max-width: 900px) {
		.start { --ways: 0px; }
		.backdrop { inset: 0 0 auto 0; height: min(92svh, 720px); }
		.backdrop :global(.picture) {
			--fx: 0.62; --fy: 0.36; --zoom: 1500px; --knob: 66%; --line-end: 46%;
			--shade: linear-gradient(0deg, #041d2c 6%, #041d2cd9 40%, #041d2c00 64%), linear-gradient(180deg, #021625b3, #02162500 24%);
		}
		.year { top: 108px; padding-inline: 14px; }
		.words { align-self: end; padding-top: min(47svh, 380px); }
		.launch .pill { width: 100%; }
		.ways { grid-template-columns: minmax(0, 1fr); padding: 0; }
		.ways a { min-height: 104px; border: 0; border-top: 1px solid #ffffff2b; }
		.ways img { width: 104px; height: 104px; }
	}
</style>
