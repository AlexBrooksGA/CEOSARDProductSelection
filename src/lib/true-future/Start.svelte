<script lang="ts">
	/** Kansas, first look. The first thing a student sees is a puzzle that anyone can guess at. */
	import { lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	const guesses = ['Someone drew it', 'Something grows there', 'Something landed', 'No idea yet'];
</script>

<section class="stage night start">
	<div class="backdrop">
		<Picture width={1720} height={967} focus={{ x: 860, y: 483 }} eager
			after={{ src: 'kansas-hero.webp', small: 'kansas-hero-small.webp', alt: 'Farmland seen from space. Hundreds of dark green circles sit in a grid of square tan and green fields.' }} />
	</div>
	<Bar step="start" {discover} />
	<div class="frame words">
		<p class="tag leaf">Kansas, USA · From 786 km up</p>
		<h1 class="huge">What on Earth made <em>this?</em></h1>
	</div>
	<div class="frame foot">
		<div>
			<p id="tf-guess">Have a guess. Nobody’s marking it.</p>
			<div class="guesses" role="group" aria-labelledby="tf-guess">
				{#each guesses as guess (guess)}
					<button type="button" class="choice" aria-pressed={book.choices.picks.guess === guess} onclick={() => book.pick('guess', guess)}>{guess}</button>
				{/each}
			</div>
		</div>
		<div class="on">
			<a class="pill" href={lesson('closer')}>Go closer →</a>
			<a class="other" href={lesson('pictures')}>Show me a different picture</a>
		</div>
	</div>
</section>

<style>
	.start { display: grid; grid-template-rows: auto 1fr auto; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --shade: linear-gradient(90deg, #021625f2 0%, #021625c9 34%, #02162500 62%), linear-gradient(180deg, #021625d9 0, #02162500 17%), linear-gradient(0deg, #02162599, #02162500 24%); }
	.words { position: relative; padding-block: clamp(20px, 6.4svh, 64px) 20px; }
	.start h1 { text-wrap: wrap; max-width: 5.45em; margin: 14px 0 0 -0.04em; font-size: clamp(3.4rem, min(9.2vw, 16.2svh), 11rem); line-height: 0.93; }
	.foot { position: relative; display: flex; justify-content: space-between; align-items: end; gap: 24px; padding-bottom: clamp(24px, 6svh, 58px); }
	.foot p { margin-bottom: 18px; color: #fff; font-size: clamp(1.15rem, 1.56vw, 1.7rem); line-height: 1.3; }
	.guesses { display: flex; flex-wrap: wrap; gap: 12px; }
	.on { flex: none; display: grid; justify-items: end; gap: 8px; }
	.pill { min-height: 64px; }
	.other { display: inline-flex; align-items: center; min-height: 44px; padding: 4px 12px; border-radius: 6px; background: #021625cc; color: #fff; font-size: 1.22rem; }
	@media (min-width: 901px) and (max-height: 720px) {
		.words { padding-block: 16px 12px; }
		.start h1 { font-size: 14.5svh; }
		.guesses .choice { min-height: 50px; padding-inline: 18px; font-size: 1.1rem; }
		.pill { min-height: 52px; }
	}
	@media (max-width: 900px) {
		.backdrop { inset: 0 0 auto; height: min(78svh, 620px); }
		.backdrop :global(.picture) { --zoom: 1100px; --shade: linear-gradient(0deg, #041d2c 3%, #041d2ce0 34%, #041d2c00 72%), linear-gradient(180deg, #021625cc, #02162500 20%); }
		.words { align-self: end; padding-top: min(25svh, 210px); padding-bottom: 22px; }
		.tag { display: none; }
		.start h1 { max-width: 5em; font-size: clamp(3.3rem, 17vw, 6.4rem); line-height: 0.97; }
		.foot { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; padding-bottom: 22px; }
		.foot p { margin-bottom: 12px; font-size: 1.1rem; }
		.guesses { display: grid; gap: 9px; }
		.guesses .choice { min-height: 50px; text-align: left; font-size: 1.08rem; }
		.on { justify-items: stretch; }
		.pill { width: 100%; }
		.other { justify-content: center; font-size: 1.05rem; color: var(--gold); background: none; }
	}
</style>
