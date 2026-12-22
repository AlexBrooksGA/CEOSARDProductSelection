<script lang="ts">
	import type { Step } from './journey';
	import { lesson } from './links';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const more: [Step, string, string, string][] = [
		['cloud', 'Was it cut, or was it cloud?', 'Forest monitoring analyst', 'leaf'],
		['trust', 'Is the satellite telling the truth?', 'Calibration scientist', 'gold'],
		['slope-site', 'Which slope is moving?', 'Geologist', ''],
		['beach', 'Where is the sea getting closer?', 'Coastal planner', ''],
		['habitat', 'Which label is wrong?', 'Ecologist', '']
	];
</script>

<section class="stage night jobs">
	<div class="feature">
		<div class="backdrop">
			<Picture width={1757} height={1500} focus={{ x: 1230, y: 800 }} eager
				after={{ src: 'ice-radar.webp', small: 'ice-radar-small.webp', alt: 'Radar picture of sea ice off Greenland. Broken ice on the left swirls into open water on the right.' }} />
		</div>
		<div class="words">
			<p class="tag sea">Ice analyst · True Blue</p>
			<h1 class="huge">Can the ship get through?</h1>
			<p class="brief">You have one radar picture, taken in the dark. The captain needs an answer.</p>
			<a class="pill" href={lesson('ship')}>Make the call →</a>
			<p class="credit">Sentinel-1C radar · Greenland Sea · 25 January 2026, polar night</p>
		</div>
		<p class="person"><strong>A real person goes here</strong><i>○ Not yet asked</i></p>
	</div>
	<div class="top"><Bar step="careers" {discover} /></div>
	<nav class="more" aria-label="More jobs">
		<h2>Five more calls to make</h2>
		{#each more as [step, question, job, tone] (step)}
			<a href={lesson(step)}><strong>{question}</strong><span class={tone}>{job}</span></a>
		{/each}
	</nav>
</section>

<style>
	.jobs { display: grid; grid-template-columns: 66fr 34fr; }
	.top { position: absolute; inset: 0 0 auto; }
	.feature { position: relative; display: grid; align-items: center; padding: 84px 24px 30px max(16px, calc((100vw - var(--trim)) / 2)); }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) {
		--fx: 0.8; --fy: 0.36; --zoom: 1650px;
		--shade: linear-gradient(90deg, #021625f0, #021625b8 48%, #02162500 84%), linear-gradient(0deg, #021625b3, #02162500 30%), linear-gradient(180deg, #021625a6, #02162500 16%);
	}
	.words { position: relative; }
	h1 { max-width: 5.6em; margin: 16px 0 0 -0.04em; }
	.brief { max-width: 25em; margin: clamp(16px, 3svh, 28px) 0; color: #fff; font-size: clamp(1.15rem, 1.45vw, 1.5rem); line-height: 1.4; }
	.credit { margin-top: 26px; font: 0.82rem/1.5 var(--font-mono); color: #d7e6ec; }
	.person {
		position: absolute; right: 36px; bottom: 34px; width: clamp(170px, 15vw, 236px); aspect-ratio: 1; border-radius: 50%; border: 3px dashed var(--gold); background: #041d2cd9;
		display: grid; align-content: center; justify-items: center; gap: 4px; text-align: center; color: #fff; padding: 22px;
	}
	.person strong { color: var(--gold); font-size: 1.2rem; line-height: 1.2; max-width: 8em; }
	.more { display: flex; flex-direction: column; justify-content: center; padding: 84px max(20px, calc((100vw - var(--trim)) / 2)) 30px clamp(24px, 3vw, 50px); }
	h2 { color: var(--gold); margin-bottom: 14px; }
	.more a { display: block; border-top: 1px solid #ffffff33; padding-block: clamp(12px, 2.1svh, 20px); color: #fff; }
	.more a:hover { text-decoration: none; background: linear-gradient(90deg, #ffffff17, #ffffff00); }
	.more strong { display: block; font-size: clamp(1.3rem, 1.8vw, 1.8rem); line-height: 1.12; letter-spacing: -0.035em; }
	.more span { display: block; margin-top: 4px; font-weight: 400; color: #cfdbe1; }
	.more .leaf { color: #b5f696; }
	.more .gold { color: var(--gold); }
	@media (max-width: 1240px) { .person { display: none; } }
	@media (max-width: 900px) {
		.jobs { grid-template-columns: minmax(0, 1fr); }
		.feature { min-height: min(86svh, 700px); align-items: end; padding: 110px 16px 24px; }
		.feature .pill { width: 100%; }
		.backdrop :global(.picture) { --fx: 0.6; --fy: 0.24; --zoom: 1000px; --shade: linear-gradient(0deg, #041d2c 12%, #041d2cdb 54%, #041d2c00 82%), linear-gradient(180deg, #021625b3, #02162500 20%); }
		.more { padding: 26px 16px; }
	}
</style>
