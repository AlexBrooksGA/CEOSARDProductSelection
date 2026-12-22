<script lang="ts">
	import { onMount } from 'svelte';
	import { lesson } from './links';
	import { describe, frame, inkOn, loadGrid, measure, patchA, pictures, type Reading } from './palaw';
	import { workbook, type Spot } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	import Ring from './Ring.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	const ours: Reading = { kind: 'land', before: patchA.before, after: patchA.after, colours: patchA.colours };
	/** Places worth a look, for readers who would rather not hunt. */
	const ideas: Spot[] = [{ x: 1401, y: 806 }, { x: 1270, y: 930 }, { x: 1060, y: 640 }, { x: 1100, y: 1060 }];
	let cut = $state(46);
	let chosen = $state(0);
	let grid = $state<Awaited<ReturnType<typeof loadGrid>>>();
	let failed = $state(false);
	let spots = $derived([{ x: patchA.x, y: patchA.y }, ...book.choices.spots]);
	let spot = $derived(spots[Math.min(chosen, spots.length - 1)]!);
	let reading = $derived<Reading | undefined>(spot.x === patchA.x && spot.y === patchA.y ? ours : grid && measure(grid, spot.x, spot.y));
	onMount(load);
	async function load() {
		failed = false;
		try {
			grid = await loadGrid();
		} catch {
			failed = true;
		}
	}
	function add(x: number, y: number) {
		if (Number.isNaN(x)) {
			const next = ideas.find((idea) => !book.choices.spots.some((s) => s.x === idea.x && s.y === idea.y)) ?? ideas[0]!;
			({ x, y } = next);
		}
		if (failed) void load();
		// Keep the newest five.
		book.choices.spots = [...book.choices.spots, { x, y }].slice(-5);
		chosen = book.choices.spots.length;
		book.saveChoices();
	}
	function reset() {
		book.choices.spots = [];
		chosen = 0;
		book.saveChoices();
	}
</script>

<section class="stage night spot">
	<div class="backdrop">
		<Picture {...frame} focus={patchA} eager bind:cut label="Move the line between 2010 and 2026" onpick={add}
			before={{ ...pictures[2010], alt: 'Palaw, Myanmar, 14 February 2010, Landsat 5. The land inside ring 1 is tan.' }}
			after={{ ...pictures[2026], alt: 'The same place, 2 February 2026, Landsat 9. The land inside ring 1 is dark green.' }}>
			{#snippet marks()}
				{#each spots as { x, y }, i (i)}
					<Ring x={x / frame.width} y={y / frame.height} name={String(i + 1)} size={i === chosen ? 'large' : 'small'} />
				{/each}
			{/snippet}
		</Picture>
		<span class="year one" style:right={100 - cut + '%'}>2010</span>
		<span class="year two" style:left={cut + '%'}>2026</span>
	</div>
	<Bar step="spot" {discover} />
	<div class="frame words">
		<div>
			<h1 class="huge">What changed?</h1>
			<p>Drag the line. Tap anything that looks different.</p>
		</div>
		<div class="found">
			<div class="pick" role="group" aria-label="Your spots">
				{#each spots as _, i (i)}
					<button type="button" aria-pressed={i === chosen} aria-label={'Spot ' + (i + 1)} onclick={() => (chosen = i)}>{i + 1}</button>
				{/each}
				<button type="button" class="idea" onclick={() => add(NaN, NaN)}>Pick one for me</button>
			</div>
			<div aria-live="polite">
				<div class="swatches" class:blank={reading?.kind !== 'land'}>
					<span style:background-color={reading?.colours?.[0]} style:color={inkOn(reading?.colours?.[0])}><small>2010</small>{#if reading?.kind === 'land'}<b>{reading.before}</b>{/if}</span>
					<span style:background-color={reading?.colours?.[1]} style:color={inkOn(reading?.colours?.[1])}><small>2026</small>{#if reading?.kind === 'land'}<b>{reading.after}</b>{/if}</span>
				</div>
				<p>
					{#if reading}
						<strong>Spot {chosen + 1}.</strong> {describe(reading)}
						{#if reading.kind === 'land'}Greenness is out of 100. More leaves score higher.{/if}
					{:else if failed}
						The measurements didn’t load. Tap again to retry.
					{:else}
						Measuring…
					{/if}
				</p>
			</div>
			<a class="pill" href={lesson('trust')}>Can I trust these pictures? →</a>
			{#if book.choices.spots.length}<button type="button" class="quiet" onclick={reset}>Clear my spots</button>{/if}
		</div>
	</div>
</section>

<style>
	.spot { display: grid; grid-template-rows: auto 1fr; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) {
		--fx: 0.49; --fy: 0.45; --zoom: 3000px; --knob: 80%;
		--shade: linear-gradient(180deg, #021625d1, #02162500 22%), linear-gradient(74deg, #021625e6, #021625a6 22%, #02162500 44%), linear-gradient(0deg, #021625e0, #02162566 20%, #02162500 40%);
	}
	.year { position: absolute; top: 92px; padding-inline: 28px; font-size: clamp(2.6rem, 5.6vw, 6rem); font-weight: 600; letter-spacing: -0.05em; line-height: 1; text-shadow: 0 2px 26px #021524; pointer-events: none; }
	.words { position: relative; align-self: end; display: flex; justify-content: space-between; align-items: end; gap: 24px; padding-bottom: clamp(24px, 5svh, 52px); pointer-events: none; }
	h1 { max-width: 5em; margin-left: -0.04em; }
	.words > div > p { margin-top: 16px; font-size: 1.25rem; color: var(--secondary); }
	.found { pointer-events: auto; width: min(100%, 396px); flex: none; display: grid; gap: 12px; }
	.found p { color: #fff; margin-top: 10px; line-height: 1.4; }
	.pick { display: flex; flex-wrap: wrap; gap: 6px; }
	.pick button { min-width: 44px; min-height: 44px; border-radius: 22px; border: 1.5px solid #ffffff8c; background: #041d2cc7; color: #fff; font-weight: 600; cursor: pointer; }
	.pick [aria-pressed='true'] { background: var(--gold); border-color: var(--gold); color: #041d2c; }
	.pick .idea { padding-inline: 16px; margin-left: auto; }
	.pick button:hover { border-color: var(--gold); }
	.swatches { display: grid; grid-template-columns: 42fr 58fr; border-radius: 10px; overflow: hidden; }
	.swatches span { height: clamp(76px, 12svh, 104px); display: flex; align-items: end; justify-content: space-between; padding: 8px 14px; background-color: #35515f; }
	.swatches small { font-size: 1rem; font-weight: 600; }
	.swatches b { font-size: 2.6rem; line-height: 1; letter-spacing: -0.05em; font-weight: 600; }
	.found .pill { width: 100%; }
	.quiet { justify-self: center; }
	@media (max-width: 900px) {
		.backdrop { bottom: auto; height: 58svh; min-height: 380px; }
		.backdrop :global(.picture) {
			--fx: 0.5; --fy: 0.52; --zoom: 1700px; --knob: 84%; --ring: 116px;
			--shade: linear-gradient(180deg, #021625c4, #02162500 34%), linear-gradient(0deg, #041d2c, #02162500 26%);
		}
		.year { top: 60px; padding-inline: 16px; }
		.words { display: grid; align-self: start; padding-top: max(calc(58svh - 90px), 290px); gap: 18px; justify-content: stretch; }
		.words > div > p { margin-top: 8px; font-size: 1.05rem; }
		.found { width: 100%; }
	}
</style>
