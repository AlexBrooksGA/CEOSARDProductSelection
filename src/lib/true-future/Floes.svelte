<script lang="ts">
	/** Commit to a guess, then see the answer. */
	import { goto } from '$app/navigation';
	import { art, lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	const guesses = [['more', 'Yes, more'], ['less', 'No, less'], ['same', 'Exactly the same']] as const;
	function choose(id: string) {
		book.pick('floes', id);
		void goto(lesson('ice-cover'));
	}
</script>

<section class="stage night floes">
	<Bar step="floes" {discover} />
	<div class="frame scene">
		<div class="words">
			<p class="tag sea">East Greenland</p>
			<h1 class="huge">The ice breaks apart.</h1>
			<p class="big">One floe covers a quarter of the square. It splits into four. Nothing melts, and nothing floats away.</p>
		</div>
		<figure>
			<img src={art('floe-one.webp')} width="900" height="900" alt="Drawing of one large floe in a square of sea." />
			<figcaption>Before <strong>25% ice</strong></figcaption>
		</figure>
		<figure>
			<img src={art('floe-four.webp')} width="900" height="900" alt="Drawing of the same square with four smaller floes, spread apart." />
			<figcaption>After <strong>?</strong></figcaption>
		</figure>
	</div>
	<div class="frame predict">
		<h2 id="tf-more-ice">Is there more ice now?</h2>
		<div class="guesses" role="group" aria-labelledby="tf-more-ice">
			{#each guesses as [id, label] (id)}
				<button type="button" aria-pressed={book.choices.picks.floes === id} onclick={() => choose(id)}>{label}</button>
			{/each}
		</div>
	</div>
</section>

<style>
	.floes { display: grid; grid-template-rows: auto 1fr auto; }
	.scene { display: grid; grid-template-columns: 1.38fr 1fr 1fr; gap: 30px; align-items: start; padding-block: clamp(6px, 3.4svh, 32px) 20px; }
	.floes h1 { text-wrap: wrap; max-width: 5em; margin: 12px 0 0 -0.05em; font-size: clamp(3.1rem, min(6.5vw, 11.6svh), 8rem); line-height: 0.97; }
	.big { max-width: 21em; margin-top: clamp(18px, 3.4svh, 32px); font-size: clamp(1.2rem, 1.56vw, 1.75rem); line-height: 1.36; }
	img { height: auto; border-radius: var(--radius-panel); }
	figcaption { margin-top: 12px; color: #fff; font-weight: 600; font-size: clamp(1.15rem, 1.5vw, 1.7rem); }
	figcaption strong { margin-left: 0.4em; color: var(--gold); }
	.predict { padding-bottom: clamp(24px, 5.8svh, 54px); }
	h2 { color: #fff; font-size: clamp(1.5rem, 2.12vw, 2.4rem); letter-spacing: -0.035em; }
	.guesses { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 20px; }
	.guesses button { min-height: clamp(64px, 10svh, 92px); border: 2px solid #ffffffa6; border-radius: var(--radius-panel); background: none; color: #fff; font: 600 clamp(1.25rem, 1.87vw, 2.1rem)/1.15 var(--font-sans); letter-spacing: -0.03em; cursor: pointer; }
	.guesses button:hover { border-color: var(--gold); background: #0d3247; }
	.guesses [aria-pressed='true'] { background: var(--gold); border-color: var(--gold); color: #041d2c; }
	@media (max-width: 900px) {
		.scene { grid-template-columns: 1fr 1fr; gap: 14px; }
		.words { grid-column: 1 / -1; }
		.guesses { grid-template-columns: minmax(0, 1fr); gap: 10px; margin-top: 14px; }
	}
</style>
