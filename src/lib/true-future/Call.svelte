<script lang="ts">
	/** One real picture, three places and one decision, checked against another measurement. */
	import { screens } from './journey';
	import { lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { step, discover }: { step: 'ship' | 'cloud'; discover: string } = $props();
	const calls = {
		ship: {
			job: 'Ice analyst · Greenland Sea',
			frame: { width: 1757, height: 1500 },
			focus: { x: 1180, y: 880 },
			picture: { src: 'ice-radar.webp', small: 'ice-radar-small.webp', alt: 'Radar picture of sea ice. A is among broken ice, B is on a curling tongue of ice and C is on a bright, smooth area to the right.' },
			ask: 'Radar sees in the dark and through cloud. Smooth surfaces look dark. Rough ones look bright.',
			spots: [
				{ name: 'A', x: 720, y: 760, value: '100%', reply: 'A is packed with broken ice.' },
				{ name: 'B', x: 1160, y: 1010, value: '95%', reply: 'B is a tongue of drifting ice.' },
				{ name: 'C', x: 1640, y: 900, value: '0%', reply: '' }
			],
			answer: 'C',
			verdict: 'Open water at C.',
			why: 'Bright doesn’t always mean ice. Wind roughens the sea, and rough water shines in radar. Look for edges and cracks as well.',
			check: 'Ice cover on the same day, measured by another satellite',
			source: 'AMSR2 sea ice concentration, University of Bremen, 25 January 2026. A real crew would use an official ice chart.',
			credit: 'Sentinel-1C radar · 25 January 2026 · not a map projection'
		},
		cloud: {
			job: 'Forest monitoring analyst · Palaw',
			frame: { width: 2347, height: 1660 },
			focus: { x: 1900, y: 575 },
			picture: { src: 'palaw-2010.webp', small: 'palaw-2010-small.webp', alt: 'Forested hills near Palaw in 2010. A is on pale fields beside a river, B is on a white patch over the hills and C is on small pale marks beside a road.' },
			ask: 'Three pale patches in 2010. One of them tells you nothing about the forest. Which one?',
			spots: [
				{ name: 'A', x: 1612, y: 585, value: 'Clear', reply: 'A is open fields beside the river.' },
				{ name: 'B', x: 2110, y: 387, value: 'Cloud', reply: '' },
				{ name: 'C', x: 1830, y: 740, value: 'Clear', reply: 'C is bare ground beside a road.' }
			],
			answer: 'B',
			verdict: 'B is cloud.',
			why: 'White, soft edges and a dark shadow nearby give it away. An alert here would send a ranger to healthy forest.',
			check: 'What the data itself says about each pixel',
			source: 'Landsat Collection 2 quality flags. Analysis-ready data marks cloud, so you don’t have to guess.',
			credit: 'Landsat 5 · 14 February 2010 · courtesy of USGS'
		}
	} as const;
	const book = workbook();
	let call = $derived(calls[step]);
	let choice = $derived(book.choices.picks[step]);
	let right = $derived(choice === call.answer);
	let other = $derived(call.spots.find(({ name }) => name === choice)?.reply);
	let result = $state<HTMLElement>();
	function choose(name: string) {
		book.pick(step, name);
		requestAnimationFrame(() => result?.focus({ preventScroll: true }));
	}
	function again() {
		delete book.choices.picks[step];
		book.saveChoices();
	}
</script>

<section class="stage night call">
	<div class="backdrop">
		<Picture {...call.frame} focus={call.focus} after={call.picture} eager>
			{#snippet marks()}
				{#each call.spots as { name, x, y, value } (name)}
					<button type="button" class="spot" class:chosen={choice === name} class:answer={choice && name === call.answer} aria-pressed={choice === name}
						style:left={(x / call.frame.width) * 100 + '%'} style:top={(y / call.frame.height) * 100 + '%'} onclick={() => choose(name)}>
						<span class="visually-hidden">Place </span><b>{name}</b>{#if choice}<span class="value">{value}</span>{/if}
					</button>
				{/each}
			{/snippet}
		</Picture>
	</div>
	<Bar {step} {discover} />
	<div class="frame words">
		<p class="tag sea">{call.job}</p>
		{#if choice}
			<div class="result" tabindex="-1" bind:this={result}>
				<h1 class="huge">{call.verdict}</h1>
				<p class="said">{right ? 'Good call.' : `You chose ${choice}. ${other}`}</p>
				<p>{call.why}</p>
				<dl>
					<dt>{call.check}</dt>
					{#each call.spots as { name, value } (name)}<dd class:answer={name === call.answer}><b>{name}</b> {value}</dd>{/each}
				</dl>
				<p class="source">{call.source}</p>
				<div class="launch">{#if step === 'ship'}<a class="pill" href={lesson('wonder-ship')}>So now I’m wondering… →</a>{:else}<a class="pill" href={lesson('pictures')}>Show me another picture →</a>{/if}<button type="button" class="quiet" onclick={again}>Choose again</button></div>
			</div>
		{:else}
			<h1 class="huge">{screens[step].title}</h1>
			<p class="ask">{call.ask}</p>
			<p class="said">Choose A, B or C on the picture.</p>
		{/if}
		<p class="credit">{call.credit}</p>
	</div>
</section>

<style>
	.call { display: grid; grid-template-rows: auto 1fr; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --fx: 0.67; --fy: 0.5; --shade: linear-gradient(90deg, #021625f5, #021625cc 30%, #02162500 52%), linear-gradient(180deg, #02162599, #02162500 16%); }
	.words { position: relative; align-self: center; padding-block: 10px 30px; pointer-events: none; }
	.words > :global(*) { max-width: min(36%, 540px); }
	.words a, .words button { pointer-events: auto; }
	h1 { margin: 14px 0 0 -0.04em; font-size: clamp(3rem, min(6.4vw, 14svh), 7rem); }
	.words p { margin-top: 16px; color: #fff; font-size: 1.12rem; line-height: 1.42; }
	.words .tag { margin: 0; color: #8beded; font-size: 0.86rem; }
	.said { font-weight: 600; color: var(--gold) !important; font-size: 1.3rem !important; }
	.result h1 { font-size: clamp(2.8rem, min(5vw, 10.5svh), 5.6rem); }
	.result:focus { outline: none; }
	dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; margin: 18px 0 0; }
	dt { grid-column: 1 / -1; color: var(--secondary); margin-bottom: 4px; }
	dd { margin: 0; padding: 10px 13px; background: #0d3247; font-size: 1.2rem; font-weight: 600; }
	dd.answer { background: var(--gold); color: #041d2c; }
	.words .source, .words .credit { font-size: 0.92rem; color: var(--secondary); }
	.words .credit { font-family: var(--font-mono); font-size: 0.8rem; }
	.launch { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; margin-top: 20px; }
	.spot {
		position: absolute; transform: translate(-50%, -50%); width: clamp(84px, 9vw, 150px); aspect-ratio: 1; border-radius: 50%; border: 4px solid #ffda88; background: #04162414; color: #fff; cursor: pointer; pointer-events: auto;
		box-shadow: 0 0 0 2px #02152466, inset 0 0 0 2px #02152444; display: grid; place-content: center; justify-items: center; gap: 6px;
	}
	.spot:hover, .spot.chosen { background: #041624a6; }
	.spot b { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; background: #ffda88; color: #041d2c; font: 700 1.25rem/1 var(--font-mono); }
	.spot.answer { background: #041624a6; border-width: 7px; }
	.value { padding: 2px 9px; border-radius: 6px; background: #041d2c; font-weight: 600; }
	@media (max-width: 900px) {
		.call { grid-template-rows: auto 1fr; }
		.backdrop { inset: 0 0 auto; height: 52svh; min-height: 340px; }
		.backdrop :global(.picture) { --fx: 0.5; --fy: 0.54; --shade: linear-gradient(180deg, #021625b3, #02162500 26%); }
		.words { align-self: start; padding-top: max(calc(52svh - 40px), 300px); }
		.words > :global(*) { max-width: none; }
		h1 { font-size: clamp(2.8rem, 14vw, 4.6rem); }
		.spot { width: 76px; border-width: 3px; gap: 1px; }
		.spot b { width: 32px; height: 32px; font-size: 1rem; }
		.value { font-size: 0.8rem; padding: 1px 6px; }
		.launch .pill { width: 100%; }
	}
</style>
