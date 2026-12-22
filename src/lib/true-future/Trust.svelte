<script lang="ts">
	import { app } from '$lib/state/app.svelte';
	import { lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	import Ring from './Ring.svelte';
	let { discover }: { discover: string } = $props();
	const store = app();
	const book = workbook();
	const frame = { width: 1760, height: 1400 };
	const patch = { x: 1006, y: 659 };
	const dates = [
		['dec', '9 Dec 2025', '9 December 2025'],
		['apr', '18 Apr 2026', '18 April 2026']
	] as const;
	let date = $state<'dec' | 'apr'>('apr');
	let cut = $state(58);
	const votes = { all: 'All of it', most: 'Most of it', half: 'About half', none: 'None of it' } as const;
	let vote = $derived(book.choices.picks.haze as keyof typeof votes | undefined);
	const replies = {
		all: 'You said all of it. The picture was hazier than it looked.',
		most: 'You said most of it. Haze did more than you’d think.',
		half: 'You called it.',
		none: 'You said none of it. Close, but the forest did fade a little.'
	};
	let long = $derived(dates.find(([id]) => id === date)![2]);
	let result: HTMLElement | undefined = $state();
	async function choose(id: string) {
		book.pick('haze', id);
		requestAnimationFrame(() => result?.focus({ preventScroll: true }));
	}
</script>

<section class="stage paper trust">
	<div class="view night">
		{#key date}
			<Picture {...frame} focus={patch} eager bind:cut label="Move the line between the picture before and after correction"
				before={{ src: `haze-${date}-before.webp`, small: `haze-${date}-before-small.webp`, alt: `Palaw on ${long}, before correction. A blue haze covers everything.` }}
				after={{ src: `haze-${date}-after.webp`, small: `haze-${date}-after-small.webp`, alt: `The same picture made analysis-ready. The haze is mostly gone and the colours are clear.` }}>
				{#snippet marks()}<Ring x={patch.x / frame.width} y={patch.y / frame.height} name="A" />{/snippet}
			</Picture>
		{/key}
		<span class="side one" style:right={100 - cut + '%'}>Before</span>
		<span class="side two" style:left={cut + '%'}>Analysis-ready</span>
		<div class="dates" role="group" aria-label="Date of the picture">
			{#each dates as [id, short] (id)}
				<button type="button" aria-pressed={date === id} onclick={() => (date = id)}>{short}</button>
			{/each}
		</div>
	</div>
	<div class="top night"><Bar step="trust" {discover} /></div>
	<div class="answer">
		<p class="brief">In four months, patch A seemed to lose 12 points of greenness. How much of that was real?</p>
		{#if vote}
			<div class="result" tabindex="-1" bind:this={result}>
				<h1 class="verdict">Half.</h1>
				<p class="rest">The rest was haze in the air.</p>
				<div class="bars" role="img" aria-label="Patch A: 6 points of real change and 6 points of haze">
					<span style:flex="57"></span><span class="haze" style:flex="59"></span>
				</div>
				<p class="keys" aria-hidden="true"><b>6 points real</b><b>6 points haze</b></p>
				<p class="reply">{replies[vote]}</p>
			</div>
			<div class="farm">
				<p><strong>The farmland is different.</strong><br />Its change was almost all real.</p>
				<div>
					<div class="bars" role="img" aria-label="Farmland: 17 of 18 points were real"><span style:flex="168"></span><span class="haze" style:flex="7"></span></div>
					<small>17 of 18 points</small>
				</div>
			</div>
			<p class="care">Some haze is still there, and the water looks different too. Better data helps. You still have to think.</p>
			<div class="job">
				<p class="tag">The job behind this</p>
				<p><strong>Calibration scientist.</strong> Checks that a satellite’s numbers can be trusted.</p>
			</div>
			<div class="foot">
				<p>
					<span class="badge assessed"><span aria-hidden="true">✓</span>CEOS-ARD assessed</span>
					<a href={store.href('/products/sentinel2-level2a')}>Sentinel-2 Level-2A</a>
				</p>
				<a class="pill" href={lesson('explain')}>Now explain it →</a>
			</div>
		{:else}
			<h1>How much was real?</h1>
			<div class="votes">
				{#each Object.entries(votes) as [id, name] (id)}
					<button type="button" onclick={() => choose(id)}>{name}</button>
				{/each}
			</div>
			<p class="care">Smoke and haze get between a satellite and the ground. Move the line to see one picture before and after it was corrected. Then make your call.</p>
		{/if}
	</div>
</section>

<style>
	.trust { display: grid; grid-template-columns: 60fr 40fr; }
	.view { position: relative; min-height: 100%; }
	.top { position: absolute; inset: 0 40% auto 0; background: none !important; }
	.top :global(.bar) { width: auto; margin: 0 28px 0 max(16px, calc((100vw - var(--trim)) / 2)); }
	.view :global(.picture) {
		position: absolute;
		--fx: 0.58; --fy: 0.46; --zoom: 1500px; --knob: 78%;
		--shade: linear-gradient(180deg, #021625cc, #02162500 26%), linear-gradient(0deg, #021625a6, #02162500 24%);
	}
	.side { position: absolute; top: 88px; padding-inline: 22px; font-size: clamp(1.5rem, 2.9vw, 3rem); font-weight: 600; letter-spacing: -0.04em; line-height: 1; white-space: nowrap; text-shadow: 0 2px 20px #021524; pointer-events: none; }
	.dates { position: absolute; bottom: 28px; left: max(16px, calc((100vw - var(--trim)) / 2)); display: flex; gap: 8px; }
	.dates button { min-height: 44px; padding: 0 16px; border-radius: 7px; border: 1.5px solid #ffffff80; background: #021625c7; color: #fff; font: 700 0.88rem var(--font-mono); cursor: pointer; }
	.dates [aria-pressed='true'] { background: var(--gold); border-color: var(--gold); color: #041d2c; }
	.answer { display: flex; flex-direction: column; padding: clamp(28px, 4.4svh, 52px) max(20px, calc((100vw - var(--trim)) / 2)) clamp(24px, 4svh, 40px) clamp(24px, 3.4vw, 64px); }
	.brief { font-size: clamp(1.1rem, 1.35vw, 1.4rem); line-height: 1.35; color: var(--ink); max-width: 28em; }
	h1 { font-size: clamp(2.6rem, 4.6vw, 5rem); margin-top: 22px; line-height: 1; }
	.verdict { font-size: clamp(7rem, min(14.6vw, 30svh), 17rem); letter-spacing: -0.07em; line-height: 0.86; margin: 18px 0 0 -0.055em; color: var(--link); }
	.result:focus { outline: none; }
	.rest { margin-top: 18px; font-size: clamp(1.4rem, 1.9vw, 2.1rem); font-weight: 600; letter-spacing: -0.03em; line-height: 1.15; color: var(--ink); }
	.bars { display: flex; gap: 3px; height: 42px; margin-top: 18px; }
	.bars span { background: var(--accent); border-radius: 7px 0 0 7px; }
	.bars .haze { border-radius: 0 7px 7px 0; background: repeating-linear-gradient(135deg, #93a9b5 0 5px, #bccbd2 5px 11px); }
	.keys { display: grid; grid-template-columns: 57fr 59fr; margin-top: 7px; }
	.keys b { color: var(--ink); font-weight: 600; }
	.keys b + b { color: var(--secondary); }
	.reply { margin-top: 10px; }
	.farm { display: grid; grid-template-columns: 1fr 34%; gap: 20px; align-items: center; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--rule); }
	.farm strong { color: var(--ink); }
	.farm .bars { height: 16px; margin: 0; }
	.farm .bars span { border-radius: 4px 0 0 4px; }
	.farm small { color: var(--secondary); font-size: 0.9rem; }
	.care { margin-top: 14px; font-size: 1rem; max-width: 34em; }
	.votes { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 26px 0 14px; }
	.votes button { min-height: clamp(76px, 13svh, 120px); border-radius: 12px; border: 2px solid var(--rule); background: var(--panel); color: var(--ink); font-size: clamp(1.25rem, 1.7vw, 1.8rem); font-weight: 600; letter-spacing: -0.03em; cursor: pointer; }
	.votes button:hover { border-color: var(--accent); background: var(--tint); }
	.foot { margin-top: auto; padding-top: 20px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 20px; }
	.foot p { display: grid; justify-items: start; gap: 5px; }
	.foot p a { text-decoration: underline; text-underline-offset: 3px; }
	@media (max-width: 1000px) {
		.trust { grid-template-columns: minmax(0, 1fr); grid-template-rows: 50svh auto; }
		.top { right: 0; }
		.top :global(.bar) { margin-inline: 16px; }
		.view { min-height: 330px; }
		.view :global(.picture) { --fx: 0.5; --fy: 0.56; --zoom: 1100px; --ring: 112px; --knob: 82%; }
		.side { top: 62px; padding-inline: 12px; font-size: clamp(1.1rem, 5vw, 2rem); }
		.dates { bottom: 14px; left: 16px; }
		.answer { padding: 22px 16px 28px; }
		.verdict { font-size: clamp(7rem, 40vw, 13rem); }
		.foot .pill { width: 100%; }
	}
</style>
