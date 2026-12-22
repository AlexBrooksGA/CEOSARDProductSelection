<script lang="ts">
	import { art, lesson } from './links';
	import type { Step } from './journey';
	let { year, step }: { year: 2010 | 2026; step: Step } = $props();

	// Crops in the published 800 × 722 image, identical for each date.
	const crops: Partial<Record<Step, [number, number, number, number]>> = {
		river: [36, 61, 718, 495],
		'date-clue': [97, 128, 620, 339],
		match: [97, 132, 620, 290],
		patches: [97, 146, 620, 330],
		'colour-clue': [218, 120, 340, 292],
		evidence: [51, 170, 697, 248],
		report: [161, 175, 549, 220],
		example: [300, 244, 244, 172]
	};
	let crop = $derived(crops[step]!);
	let short = $derived(step === 'colour-clue' || step === 'example');
	let label = $derived(short ? year : step === 'river' ? '2 February 2026　/　Landsat 9' : step === 'date-clue'
		? '2 Feb 2026　/　Wider view' : year === 2010 ? '14 Feb 2010　/　Landsat 5' : '2 Feb 2026　/　Landsat 9');
</script>

<div class="map" class:compact={step === 'report' || step === 'evidence'}>
	<svg viewBox={crop.join(' ')} role="img" aria-label={'Palaw Township in ' + year + (step === 'match'
		? ', with the bend marked beside Kyauktaung village.'
		: step === 'river' || step === 'date-clue' ? ', with a patch marked between two river channels.'
		: year === 2010 ? '. Patch A is tan between the channels. Patch B to the right is tan.' : '. Patch A is dark green between the channels. Patch B to the right is tan.')}>
		<image href={art('palaw-' + year + '.jpg')} width="800" height="722" />
		{#if step === 'match'}
			<circle cx="503" cy="225" r="21" />
			<path d="M522 212L565 178" />
			<rect x="540" y="146" width="78" height="36" rx="8" />
			<text x="579" y="171">Bend</text>
		{:else}
			{#if step === 'river'}
				<path d="M423 144L453 183" />
				<rect x="338" y="112" width="90" height="36" rx="8" />
				<text x="383" y="136">Village</text>
			{/if}
			{#each short || step === 'river' || step === 'date-clue' ? [400] : [400, 518] as centre}
				<g transform={'translate(' + centre + ' 348)'}>
					<path d="M-13 -30H-20Q-30 -30 -30 -20V-13M13 -30H20Q30 -30 30 -20V-13M-13 30H-20Q-30 30 -30 20V13M13 30H20Q30 30 30 20V13" />
					{#if step !== 'river' && step !== 'date-clue'}
						<circle cy="-48" r="18" fill="#061e2e" />
						<text class="letter" y="-41">{centre === 400 ? 'A' : 'B'}</text>
					{/if}
				</g>
			{/each}
		{/if}
	</svg>
	<span class="date-label">
		{#if typeof label === 'number'}
			{label}
		{:else}
			{label.split('　/　')[0]}<span> / </span>{label.split('　/　')[1]}
		{/if}
	</span>
	{#if step === 'patches'}
		{#each [400, 518] as centre, i}
			<a class="hotspot" href={lesson(i ? 'colour-clue' : 'evidence')} aria-label={'Patch ' + (i ? 'B' : 'A') + ', ' + year}
				style:left={(centre - crop[0]) / crop[2] * 100 + '%'} style:top={(348 - crop[1]) / crop[3] * 100 + '%'}></a>
		{/each}
	{/if}
</div>

<style>
	.map { position: relative; container-type: inline-size; }
	svg { display: block; width: 100%; border-radius: var(--radius-panel); }
	path, circle { stroke: var(--gold); stroke-width: 2.8; filter: drop-shadow(0 1px 1px black) drop-shadow(0 -1px 1px black); }
	path, circle:not([fill]) { fill: none; }
	rect { fill: #061e2e; }
	text { font-size: 19px; fill: white; font-weight: 600; text-anchor: middle; }
	.letter { font: 700 22px var(--font-mono); fill: var(--gold); }
	.hotspot { position: absolute; transform: translate(-50%, -68%); width: 11%; min-width: 44px; height: 31%; min-height: 48px; border-radius: 10px; }
	.hotspot:hover, .hotspot:focus-visible { outline: 3px solid white; outline-offset: 0; box-shadow: 0 0 0 6px #061e2e; }
	.date-label {
		position: absolute;
		top: 12px;
		left: 12px;
		padding: 6px 12px;
		border-radius: 7px;
		background: #061e2ef5;
		color: white;
		font-size: clamp(0.8rem, 1.2vw, 1.06rem);
		font-weight: 600;
	}
	.compact .date-label { font-size: min(1rem, 2.85cqi); }
	@container (max-width: 490px) {
		.date-label { font-size: 12px; left: 6px; top: 6px; padding: 3px 6px; }
		.compact .date-label { top: 0; left: 0; border-radius: 10px 0 8px; padding: 5px 8px; }
		.compact .date-label span { display: block; font-size: 0; }
	}
	@container (max-width: 345px) {
		.date-label span { display: block; font-size: 0; }
	}
</style>
