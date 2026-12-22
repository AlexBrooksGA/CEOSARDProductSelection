<script lang="ts">
	/** One Kansas field from a plane, beside the same field from space. */
	import { art, lesson } from './links';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const frame = { width: 2340, height: 1487 };
	const pivot = { x: 1166, y: 711 };
	let clue = $state(false);
</script>

<section class="stage night closer">
	<div class="backdrop">
		<Picture {...frame} focus={pivot} eager
			after={{ src: 'plane-field.webp', small: 'plane-field-small.webp', alt: 'One round green field photographed from a plane. Thin dark rings circle the centre, and a pale line runs from the middle to the upper left edge.' }}>
			{#snippet marks()}<span class="ring" style:left={(pivot.x / frame.width) * 100 + '%'} style:top={(pivot.y / frame.height) * 100 + '%'}></span>{/snippet}
		</Picture>
	</div>
	<Bar step="closer" {discover} />
	<figure class="space">
		<img src={art('space-field.webp')} width="480" height="502" alt="The same round field from space, blurred. No line can be seen." />
		<figcaption><strong>Same field, same day, from space.</strong> The line is too thin to see.</figcaption>
	</figure>
	<div class="frame words">
		<h1 class="huge">Look for the thin line.</h1>
		<div class="prompt">
			<p class="big">It runs from the middle to the edge. What could it be?</p>
			<p>One circle is about 800 metres across. That’s a ten-minute walk.</p>
		</div>
		<div aria-live="polite">
			{#if clue}
				<p class="clue"><img src={art('05-Pencil-model.svg')} alt="" /><span>Hold one end of a pencil still and swing the other end around. What shape does the tip draw?</span></p>
			{/if}
		</div>
		<div class="actions">
			<a class="pill" href={lesson('sprinkler')}>I think I know →</a>
			{#if !clue}<button type="button" class="second" onclick={() => (clue = true)}>Give me a clue</button>{/if}
		</div>
	</div>
	<p class="credit">Photo from a plane · 16 June 2023</p>
</section>

<style>
	.closer { display: grid; grid-template-rows: auto 1fr; }
	.backdrop { position: absolute; inset: 0; }
	/* The picture may stop short of the left edge, where the words sit on plain night. */
	.backdrop :global(.picture) { --fx: 0.632; --fy: 0.478; --over-w: 0.924; --shade: linear-gradient(90deg, #041d2c 17.4%, #041d2cd1 29%, #041d2c00 49%), linear-gradient(180deg, #021625cc 0, #02162500 16%); }
	.ring { position: absolute; width: clamp(40px, 3.9vw, 72px); aspect-ratio: 1; transform: translate(-50%, -50%); border: 4px solid var(--gold); border-radius: 50%; }
	.space { position: absolute; z-index: 2; top: 88px; right: 28px; width: clamp(150px, 13.3vw, 240px); padding: 9px 9px 11px; border-radius: 6px; background: #fffdf8; }
	.space img { height: auto; border-radius: 3px; }
	.space figcaption { margin-top: 8px; color: #16233f; font-size: 0.98rem; line-height: 1.32; }
	.words { position: relative; display: flex; flex-direction: column; padding-block: clamp(14px, 5svh, 52px) clamp(24px, 5.8svh, 52px); pointer-events: none; }
	.words > :global(*) { max-width: 32%; pointer-events: auto; }
	.words > h1 { max-width: 4.6em; }
	.closer h1 { text-wrap: wrap; margin-left: -0.05em; font-size: clamp(3.2rem, min(7.6vw, 13.4svh), 9rem); line-height: 0.97; }
	.prompt { display: grid; gap: 16px; margin-top: clamp(20px, 4svh, 38px); font-size: clamp(1.05rem, 1.25vw, 1.4rem); }
	.big { font-size: clamp(1.2rem, 1.56vw, 1.75rem); line-height: 1.36; }
	.clue { display: grid; grid-template-columns: 78px 1fr; align-items: center; gap: 14px; margin-top: 18px; padding: 12px 16px 12px 12px; border-radius: 12px; background: #0d3247; color: #fff; line-height: 1.36; }
	.clue img { border-radius: 8px; }
	.actions { margin-top: auto; padding-top: 24px; }
	.words .actions { max-width: 100%; align-self: start; }
	.pill { min-height: 64px; }
	.credit { position: absolute; right: 28px; bottom: 20px; }
	@media (max-width: 900px) {
		.backdrop { inset: 0 0 auto; height: min(54svh, 460px); }
		.backdrop :global(.picture) { --fx: 0.5; --fy: 0.56; --over-w: 1.45; --shade: linear-gradient(0deg, #041d2c, #041d2c00 24%), linear-gradient(180deg, #021625cc, #02162500 22%); }
		.words { padding-top: min(54svh, 460px); margin-top: -52px; }
		.words > :global(*) { max-width: none; }
		.closer h1 { font-size: clamp(3rem, 15.5vw, 6rem); }
		.space { top: auto; bottom: auto; margin-top: calc(min(54svh, 460px) - 178px); right: 14px; width: 96px; padding: 5px; }
		.space figcaption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(100%); }
		.credit { top: 60px; bottom: auto; right: auto; left: 16px; font-size: 0.8rem; }
		.words .actions { width: 100%; }
	}
</style>
