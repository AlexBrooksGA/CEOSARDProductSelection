<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Step } from './journey';
	import { art, lesson } from './links';
	import Fields from './Fields.svelte';
	import Explanation from './Explanation.svelte';
	import Palaw from './Palaw.svelte';
	let { step, heading }: { step: Step; heading: Snippet } = $props();
</script>

{#snippet pair()}
	<Palaw year={2010} {step} />
	<Palaw year={2026} {step} />
{/snippet}

{#snippet choice(letter: string, title: string, target: Step)}
	<a class="choice" href={lesson(target)}><b>{letter}</b>{title}<span aria-hidden="true">→</span></a>
{/snippet}

{#if step === 'river'}
	<div class="columns">
		<div class="copy">
			{@render heading()}
			<p>Mangroves are trees that grow along tidal shores. A scientist wants to know if the forest between these river channels has spread since 2010.</p>
			<strong>You have a picture from February 2026. Which other image would help you check?</strong>
			<div class="options">
				{@render choice('A', 'The same place in February 2010', 'match')}
				{@render choice('B', 'A closer view from the same day', 'date-clue')}
			</div>
		</div>
		<figure class="figure">
			<Palaw year={2026} {step} />
			<figcaption>Palaw Township   /   NASA Earth Observatory</figcaption>
		</figure>
	</div>
{:else if step === 'evidence'}
	<div class="grid evidence">
		<div class="copy">
			{@render heading()}
			<section><h2>What you can see</h2><p>Patch A changed from tan to dark green. Patch B stayed mostly tan.</p></section>
			<section><h2>What NASA reports</h2><p>Mangroves returned to former rice fields between the channels.</p></section>
			<strong>A classmate says people planted every tree. What evidence would you need to test that claim?</strong>
		</div>
		<div class="stack">{@render pair()}</div>
	</div>
{:else}
	{@render heading()}
	{#if step === 'date-clue'}
		<div class="grid">
			<Palaw year={2026} {step} />
			<div class="panel night detail">
				<img src={art('Palaw-2026-Grid.svg')} alt="12 by 12 grid of green average colours" />
				<section><h2>A closer look</h2><p>Each block shows the average colour of part of the marked square. Does a closer view tell you what was here years earlier?</p></section>
			</div>
		</div>
		<section><h2>Both views show the same day.</h2><p class="lead">Which date would let you test whether the forest has spread since 2010?</p></section>
	{:else if step === 'match'}
		<div class="grid">{@render pair()}</div>
		<div class="grid three">
			<section><h2>Compare the dates</h2><p>Both pictures are from February, 16 years apart. How does using the same month help?</p></section>
			<section><h2>Match the bend</h2><p>Find Kyauktaung village beside the bend. Trace the same channel down each picture with your finger.</p></section>
			<section><h2>Check the conditions</h2><p>Could cloud or a different tide change how the shore looks? Name one thing you would check.</p></section>
		</div>
	{:else if step === 'patches'}
		<div class="grid">{@render pair()}</div>
		<div class="grid">
			{@render choice('A', 'Between the two river channels', 'evidence')}
			{@render choice('B', 'To the right of the wider channel', 'colour-clue')}
		</div>
	{:else if step === 'colour-clue'}
		<p class="lead">How did the colour change? Which view looks more uniform?</p>
		<div class="grid">
			{#each [2010, 2026] as year}
				<div class="night magnify">
					<Palaw year={year === 2010 ? 2010 : 2026} {step} />
					<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
						<path d="M39 51L65 22M39 74L65 88" stroke="var(--gold)" vector-effect="non-scaling-stroke" fill="none" />
					</svg>
					<div>
						<strong>Average colours</strong>
						<img src={art('Palaw-' + year + '-Grid.svg')} alt={year === 2010 ? 'Varied tan and brown cells' : 'More uniform dark green cells'} />
					</div>
				</div>
			{/each}
		</div>
		<p class="lead">Each block averages 5 × 5 pixels from NASA’s published picture. The blocks summarise colour. They can’t reveal extra detail or show the original satellite pixel boundaries. Each grid covers the marked 60 × 60 square.</p>
	{:else if step === 'report'}
		<p class="lead">Type three short sentences or write on paper. Use both dates and separate what you see from what you infer.</p>
		<div class="grid report">
			<Fields ids={['notice', 'think', 'check']} />
			<div class="stack">{@render pair()}</div>
		</div>
	{:else if step === 'example'}
		<div class="grid">
			<Explanation kind="example" />
			<div class="stack">
				<div class="grid close">{@render pair()}</div>
				<div class="hint"><h2 class="tag">Swap reports</h2><p>Ask your partner to point to an observation, a possible explanation and a way to test it. Which sentence could you make more precise?</p></div>
			</div>
		</div>
	{/if}
{/if}

<style>
	.evidence { grid-template-columns: 43fr 54fr; }
	.report { grid-template-columns: 54fr 43fr; }
	.report .stack, .close, .options { gap: 12px; }
	.options { display: grid; }
	.choice { display: flex; align-items: center; gap: 12px; border: 1px solid var(--rule); border-radius: 12px; background: var(--nav); padding: 12px; font-size: 1.06rem; color: var(--ink); }
	.choice:hover { border-color: var(--link); }
	.choice b { padding: 6px; text-align: center; width: 34px; flex: none; border-radius: 50%; background: var(--tint); color: var(--link); }
	.choice span { margin-left: auto; color: var(--link); font-size: 1.4em; }
	.detail { grid-template-columns: 46fr 50fr; align-items: center; gap: 5%; font-size: 1.12rem; }
	section p, section p.lead { margin-top: 10px; }
	.magnify { display: grid; position: relative; grid-template-columns: 57% 34%; gap: 6%; padding: 12px; border-radius: 14px; align-items: center; text-align: center; font-size: clamp(12px, 1.26vw, 18px); color: var(--gold); }
	.magnify img { border: 1px solid var(--gold); margin-top: 12px; }
	.magnify svg { position: absolute; width: 100%; height: 100%; }
	@media (max-width: 800px) {
		.evidence, .report { grid-template-columns: minmax(0, 1fr); }
		.report .stack { order: -1; }
		.detail { font-size: 1rem; }
		.magnify { padding: 7px; }
	}
	@media (max-width: 490px) {
		.detail { grid-template-columns: 1fr; gap: 14px; }
		.detail img { width: 65%; margin-inline: auto; }
	}
</style>
