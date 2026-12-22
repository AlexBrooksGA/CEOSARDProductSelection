<script lang="ts">
	import Diagram from './Diagram.svelte';
	import type { Snippet } from 'svelte';
	import type { Step } from './journey';
	import { art, lesson } from './links';
	import Explanation from './Explanation.svelte';
	import { workbook } from './work.svelte';
	const book = workbook();
	const guesses = ['5%', '25%', '50%', '100%'];
	let zoom = $state(2);
	const shades = ['#0a4f6b', '#3c8a9d', '#a1d9df', '#f5fdff'];
	const sample = [1,2,3,2, 1,3,2,0, 2,2,0,0, 3,1,0,0];
	let { step, heading }: { step: Step; heading: Snippet } = $props();
</script>

{#snippet photograph(kansas: boolean, wide: boolean)}
	<!-- Both Kansas crops share a 2400 × 2016 source and the same corner. -->
	<svg class="scene" class:wide class:kansas preserveAspectRatio="xMaxYMid slice" viewBox={kansas ? (wide ? '0 395 2400 1120' : '1432 679 762 518')
		: (wide ? '0 90 1646 784' : '628 312 1016 386')} role="img"
		aria-label={kansas ? 'A green circular field in an outlined square. Its north-east corner is marked.' : 'Spiralling sea ice off East Greenland. Gold brackets mark the swirl.'}>
		{#if kansas}
			<image href={art('kansas.webp')} width="2400" height="2016" />
			<g transform="translate(1813.4 938) rotate(-9)">
				<rect x="-50" y="-50" width="100" height="100" />
				<circle cx="50" cy="-50" r={wide ? 7 : 4} />
			</g>
			<g class="pointer" transform={wide ? 'translate(1855 881) scale(1.65)' : 'translate(1855 881)'}>
				<path d="M0 0L64 -52" />
				<rect class="label" x="27" y="-82" width="106" height="43" rx="8" />
				<text x="80" y="-53">Corner</text>
			</g>
		{:else}
			<image href={art('greenland.webp')} width="1646" height="1097" />
			<g transform={wide ? 'translate(1239 446) scale(1.65)' : 'translate(1239 446)'}>
				<path d="M-34 -54H-50Q-66 -54 -66 -38V-22M34 -54H50Q66 -54 66 -38V-22M-34 54H-50Q-66 54 -66 38V22M34 54H50Q66 54 66 38V22" />
				{#if wide}
					<rect class="label" x="-89" y="68" width="178" height="34" rx="16" />
					<text y="91" style="font-size: 17px">Follow the spiral</text>
				{/if}
			</g>
		{/if}
	</svg>
{/snippet}

{#if step === 'satellite-basics'}
	{@render heading()}
	<Explanation kind={step} />
{:else if step === 'fields' || step === 'ice'}
	{@render photograph(step === 'fields', true)}
	<div class="hero">
		<div class="copy">
			{@render heading()}
			{#if step === 'fields'}
				<p>Look at the outlined plot. Where does the green circle stop? Point to a part of the square it misses.</p>
				<strong>Find another example. What could make the same pattern in so many fields?</strong>
				<a href={lesson('irrigation')}>I have a prediction →</a>
			{:else}
				<p>Sea ice traces a spiral in the water. If you enlarge this same image, will you be able to count every piece? Explain your prediction.</p>
				<div class="zoom">
					<label>
						<strong>What changes when you zoom in?</strong>
						<span>4 × 4 pixels · {zoom}× zoom</span>
						<input type="range" min="1" max="4" bind:value={zoom} aria-label="Pixel zoom" aria-valuetext={zoom + ' times'} />
					</label>
					<div class="sample" role="img" aria-label="The same 16 squares of sea and ice at every zoom level" style:width={zoom * 25 + '%'}>
						{#each sample as pixel}<i style:background={shades[pixel]}></i>{/each}
					</div>
				</div>
			{/if}
		</div>
		<div class="credit">{step === 'fields' ? 'Kansas, USA    /    Terra ASTER    /    24 June 2001    /    Processed colour' : 'East Greenland   /   Terra MODIS   /   4 June 2024'}</div>
	</div>
{:else}
	<div class="columns">
		<div class="copy">
			{@render heading()}
			{#if step === 'pencil'}
				<p>Crops can look different as they grow and ripen. Can you explain why so many fields still have the same outline?</p>
				<div class="hint pencil">
					<img src={art('05-Pencil-model.svg')} alt="Pencil rotating around its fixed pivot" />
					<div class="tag">Try it on paper</div>
					<p>Hold one end of a pencil still. Swing the other end around it. What path does the tip trace?</p>
					<strong class="ask">Where would each end be in the field?</strong>
				</div>
			{:else if step === 'irrigation'}
				<p>A pipe on wheels turns around a fixed point, just like the pencil. Sprinklers along the pipe water a circle. The corners lie beyond its reach.</p>
				<p>Farmers call this centre-pivot irrigation. Some circles here are 800 metres across. Others are twice as wide.</p>
				<strong class="ask">Can the shape tell you how much water was used? What would you measure?</strong>
			{:else if step === 'floes'}
				<p>Each square shows the patch of ocean covered by one pixel. A piece of floating ice, called a floe, covers a quarter of the first square.</p>
				<p>The floe breaks into four pieces. None of the ice melts or leaves the square.</p>
				<strong>What changes? What stays the same? How much of the second square is ice?</strong>
				<div class="guesses" role="group" aria-label="Your prediction">
					{#each guesses as guess (guess)}
						<button type="button" aria-pressed={book.choices.picks.floes === guess} onclick={() => book.pick('floes', guess)}>{guess}</button>
					{/each}
				</div>
			{:else}
				{#if book.choices.picks.floes}
					<p class="said">{book.choices.picks.floes === '25%' ? 'You said 25%, and you’re right.' : `You said ${book.choices.picks.floes}. It’s still 25%.`}</p>
				{/if}
				<p>One floe becomes four. Together they still cover 25% of the square. If you only knew the percentage, you couldn’t tell how many pieces there were.</p>
				<p>Zooming makes each pixel look bigger. To see smaller pieces, we need an image that recorded finer detail.</p>
				<strong class="ask">What would you need to find out which way the ice is moving?</strong>
			{/if}
		</div>
		{#if step === 'pencil'}
			<figure class="figure">
				{@render photograph(true, false)}
				<figcaption>South-west Kansas   /   NASA Earth Observatory   /   Processed colour</figcaption>
			</figure>
		{:else if step === 'irrigation'}
			<Diagram src={art('06-Centre-pivot.svg')} alt="Centre-pivot irrigation. The pivot stays in one place. The pipe turns and sprays water. The spray misses the corners." />
		{:else if step === 'floes'}
			<Diagram src={art('08-Predict-ice-cover.svg')} alt="Model of one pixel before and after the split. One floe covers 25%. What is the cover with four floes?" />
		{:else}
			<div class="stack">
				<Diagram src={art('09-Compare-ice-cover.svg')} alt="One floe and four floes each cover 25% of their square." />
				<figure class="eddy">
					{@render photograph(false, false)}
					<figcaption>A swirling current, called an eddy, carries the ice.</figcaption>
				</figure>
			</div>
		{/if}
	</div>
{/if}

<style>
	.zoom { display: grid; grid-template-columns: minmax(0, 1fr) min(34%, 116px); align-items: center; padding: 16px; background: #0a2738; border-radius: var(--radius-panel); gap: 16px; font-size: 1rem; }
	.zoom label { display: grid; min-width: 0; gap: 5px; }
	.zoom span { font: .875rem var(--font-mono); color: var(--gold); }
	.zoom input { width: 100%; accent-color: var(--gold); height: 36px; margin: 0; cursor: pointer; }
	.sample { justify-self: center; display: grid; grid-template-columns: repeat(4, 1fr); aspect-ratio: 1; gap: 1px; }
	.scene { display: block; width: 100%; border-radius: var(--radius-panel); }
	.wide { position: absolute; z-index: -2; inset: 0; height: 100%; border-radius: 0; }
	.wide.kansas { background: #061e2e; }
	g { stroke: var(--gold); stroke-width: 3px; fill: none; filter: drop-shadow(0 1px 2px #00121c) drop-shadow(0 -1px 1px #00121c); }
	.label, text { stroke: none; fill: #061e2e; }
	text { fill: white; font-size: 21px; font-weight: 600; text-anchor: middle; }
	.hero::before {
		content: ''; position: absolute; inset: 0; z-index: -1;
		background: linear-gradient(180deg, #021825d9, transparent 17%), linear-gradient(90deg, #021825 4%, #021825f5 31%, #021825b8 47%, transparent 69%),
			linear-gradient(0deg, #021825ed, transparent 29%);
	}
	.hero { display: flex; justify-content: space-between; align-items: end; gap: 18px; }
	.hero .copy { max-width: 44rem; width: 48%; gap: 26px; }
	.hero .copy :global(h1) { font-size: clamp(3rem, min(7vw, 14svh), 7.4rem); }
	.guesses { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
	.guesses button { min-height: 64px; border: 2px solid var(--rule); border-radius: 12px; background: var(--panel); color: var(--ink); font-size: 1.4rem; font-weight: 600; letter-spacing: -0.03em; cursor: pointer; }
	.guesses button:hover { border-color: var(--accent); }
	.guesses [aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
	.said { font-weight: 600; color: var(--link); font-size: 1.3em; }
	.hero a { padding-block: 10px; }
	.credit, .eddy figcaption { padding: 9px 13px; color: white; background: #061e2ee8; border-radius: 8px; font-size: 14px; }
	.eddy { position: relative; }
	.eddy figcaption { position: absolute; bottom: 14px; left: 14px; max-width: 90%; font-weight: 600; }
	.pencil { grid-template-columns: 1fr 30%; }
	.pencil img { grid-column: 2; grid-row: 1/3; align-self: center; }
	.pencil strong { grid-column: 1/-1; }
	@media (max-width: 1050px) {
		.wide { position: static; width: 100%; height: auto; aspect-ratio: 1.55; border-radius: 12px; }
		.hero::before { display: none; }
		.hero { display: contents; }
		.hero .copy { width: 100%; max-width: none; display: contents; font-size: 1.15rem; }
		.hero a { max-width: 518px; }
		.hero :global(.heading) { order: -2; }
		.hero p { order: -1; }
		.credit { padding: 0; }
		.eddy figcaption { position: static; }
	}
	@media (max-width: 510px) {
		.wide { aspect-ratio: 1.14; }
		.wide .pointer { transform: translate(1855px, 881px) scale(2.5); }
		.wide:not(.kansas) { aspect-ratio: 1; }
	}
</style>
