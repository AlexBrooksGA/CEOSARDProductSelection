<script lang="ts">
	import Diagram from './Diagram.svelte';
	import { art } from './links';
	let { radar, active = $bindable() }: { radar: boolean; active: number } = $props();

	// Coordinates are in the original artwork, above its static legend.
	const opticalPaths = ['M144 115 L292 254', 'M292 254 L454 109'];
	const radarPaths = ['M230 113 L491 176', 'M486 195 L217 136'];
	const labels = ['Red', 'Green', 'Blue'];
	const pixels = [
		[53,138,150], [102,165,94], [222,173,84],
		[38,121,131], [72,152,124], [141,192,97],
		[64,132,70], [52,144,166], [109,173,103]
	];
	let enabled = $state([true, true, true]);
	let visit = $state(1);
	let channels = $derived(labels.filter((_, i) => enabled[i]));
	let description = $derived(radar
		? ['Select the rock to trace the echo back to Sentinel-1.', 'Select a visit to see the distance to the same rock.', 'On which visit is the rock closer to the satellite?'][active]
		: ['Select Sentinel-2 to trace the reflected light.', 'Try switching off a band. How do the colours change?', 'Switch bands on or off to mix the pixel colours.'][active]);

	function toggle(i: number) {
		active = 2;
		enabled[i] = !enabled[i];
	}
</script>

<Diagram src={art(radar ? '22-Sentinel-1-radar.svg' : '03-Optical-imaging.svg')}
	alt={radar ? 'Sentinel-1 transmits a pulse and receives the echo. The distance to the rock is shorter on visit 2.' : 'Sunlight reflects off a field to Sentinel-2. Computers combine three bands to make a colour image.'}>
	<figure class="instrument night">
		<div class="scene">
			<svg viewBox={radar ? '0 0 693 306' : '0 0 679 319'} role="img"
				aria-label={radar && active === 2 ? 'Distance to the same rock on visit ' + visit : radar ? 'Sentinel-1 sends radar pulses to a rock on the slope and receives the echo.' : 'Sunlight hits a field and reflects into the sensor on Sentinel-2.'}>
				{#if radar && active === 2}
					{@const x = visit === 1 ? 540 : 467}
					<text x="28" y="39" fill="var(--gold)" font-family="var(--font-mono)" font-size="17">SENTINEL-1</text>
					<g transform="translate(136 114) rotate(13)">
						<rect x="-102" y="-19" width="204" height="35" fill="#325f87" stroke="#a0cde1" />
						{#each Array(19) as _, n}
							<path d={'M' + (n * 10 - 90) + ' -19v35'} stroke="#91bad2" />
						{/each}
						<path d="M-102 -7H102M-102 5H102" stroke="#91bad2" />
						<rect x="-21" y="-25" width="42" height="43" rx="3" fill="#efba58" />
						<rect x="-14" y="-29" width="28" height="12" rx="2" fill="#f9f6e8" />
						<rect x="-75" y="20" width="150" height="14" fill="#416575" stroke="#c7dee9" stroke-width="2" />
					</g>
					<path d="M0 280L90 244L162 260L226 210L355 265L575 165L621 119L693 177V306H0Z" fill="#64818c" />
					<path d="M0 293L169 253L283 282L436 237L578 211L645 142L693 172V306H0Z" fill="#395957" />
					<path d={'M' + (x - 95) + ' 271l72 -61l23 -12l34 14l53 69Z'} fill="#a4bec0" transform={'translate(0 ' + (x - 540) * .24 + ')'} />
					<line x1="210" y1="119" x2="540" y2="198" stroke="#a4bec0" stroke-dasharray="6 6" stroke-width="3" />
					<g stroke={visit === 1 ? 'var(--gold)' : '#94ebd9'} stroke-width="5">
						<line x1="210" y1="119" x2={x} y2={198 + (x - 540) * .24} />
						<circle cx={x} cy={198 + (x - 540) * .24} r="10" fill="#061e2e" />
					</g>
					<text x="400" y="70" fill="white" font-size="26" font-weight="600">Visit {visit}</text>
					<text x={x} y="150" fill="white" font-size="22" text-anchor="middle">Rock</text>
				{:else}
					<image href={art(radar ? '22-Sentinel-1-radar.svg' : '03-Optical-imaging.svg')} width={radar ? 693 : 679} height={radar ? 425 : 424} />
					{#each (radar ? radarPaths : opticalPaths) as path, i}
						{#if active === i}
							<path d={path} stroke={i ? '#89f4df' : 'var(--gold)'} stroke-opacity=".28" stroke-width="14" />
							<path class="beam" d={path} stroke="white" stroke-width="5" stroke-dasharray="8 25" stroke-linecap="round" />
						{/if}
					{/each}
				{/if}
			</svg>
			{#each (radar ? ['Send pulse from Sentinel-1', 'Trace the echo from the rock'] : ['Follow the sunlight', 'Explore the Sentinel-2 sensor']) as label, i}
				<button class="target" aria-label={label} aria-pressed={active === i} onclick={() => active = i}
					class:solar={!radar && i === 1} class:craft={radar && i === 0}
					style:left={radar ? (i ? (active !== 2 ? '72%' : visit === 1 ? '78%' : '67%') : '20%') : (i ? '74%' : '15.5%')}
					style:top={radar ? (i ? '61%' : '38%') : (i ? '28%' : '27%')}></button>
			{/each}
		</div>
		<figcaption>
			<p aria-live="polite">{description}</p>
			{#if radar}
				<div class="visits">
					{#each [1, 2] as n}
						<button class="switch" aria-pressed={active === 2 && visit === n} onclick={() => { active = 2; visit = n; }}>
							Visit {n}
							<span class="track"><i style:width={n === 1 ? '100%' : '78%'}></i></span>
						</button>
					{/each}
				</div>
				<span class="visually-hidden">The line to the same rock is longer on visit 1 than on visit 2.</span>
			{:else}
				<div class="mix">
					<div class="bands">
						{#each labels as name, i}
							<button class="switch" aria-pressed={enabled[i]} onclick={() => toggle(i)}>
								<span class="swatch" style:--band={['#ff8787', '#91e594', '#86baff'][i]}></span>{name}
							</button>
						{/each}
					</div>
					<div class="pixels" role="img" aria-label={'Illustrative pixels with ' + (channels.join(', ') || 'no') + ' bands'}>
						{#each pixels as pixel}
							<i style:background={'rgb(' + pixel.map((v, i) => enabled[i] ? v : 0).join(',') + ')'}></i>
						{/each}
					</div>
				</div>
			{/if}
		</figcaption>
	</figure>
</Diagram>

<style>
	.instrument { overflow: hidden; border-radius: var(--radius-panel); background: #0a2738; }
	.scene { position: relative; }
	.scene > svg { display: block; width: 100%; overflow: hidden; }
	button { cursor: pointer; color: white; }
	.target { position: absolute; transform: translate(-50%, -50%); width: 17%; aspect-ratio: 1; border: 0; border-radius: 50%; background: none; }
	.solar { width: 40%; aspect-ratio: 1.9; border-radius: 16%; }
	.craft { width: 34%; aspect-ratio: 2.2; border-radius: 20%; }
	.target:hover, .target[aria-pressed=true] { box-shadow: 0 0 0 2px var(--gold), 0 0 18px #ffda8844; }
	figcaption { margin: 0; padding: 14px clamp(12px, 1.6vw, 28px) 18px; background: #103447; }
	figcaption p { font-weight: 600; color: white; font-size: 1rem; }
	.mix, .bands, .switch { display: flex; gap: 8px; align-items: center; }
	.mix { justify-content: space-between; margin-top: 10px; }
	.switch { justify-content: center; padding: 8px 14px; min-height: 44px; border-radius: var(--radius-control); border: 1px solid #7895a1; background: #092434; font-size: .9375rem; font-weight: 600; }
	.switch:hover, .switch[aria-pressed=true] { border-color: #9beade; background: #164953; }
	.swatch { width: 13px; height: 13px; border: 1px solid var(--band); border-radius: 3px; }
	[aria-pressed=true] .swatch { background: var(--band); }
	.pixels { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; width: 3.75rem; aspect-ratio: 1; background: #79959a; border: 1px solid #79959a; }
	.visits { display: grid; gap: 6px; margin-top: 10px; }
	.visits .switch { justify-content: space-between; }
	.track { width: 73%; border-right: 1px solid #98afba; padding-block: 7px; }
	.track i { height: 3px; background: currentColor; color: var(--gold); display: block; position: relative; }
	.visits button:last-child i { color: #94ebd9; }
	.track i::after { content: ''; position: absolute; right: -6px; top: -5px; width: 13px; height: 13px; border-radius: 50%; background: currentColor; }
	@media (prefers-reduced-motion: no-preference) {
		.beam { animation: trace 1.2s linear 3; }
		@keyframes trace { to { stroke-dashoffset: -99; } }
	}
	@media (max-width: 1080px) {
		.bands { gap: 5px; }
		.bands .switch { padding: 5px 8px; flex-direction: column; gap: 5px; font-size: .875rem; }
		.pixels { width: min(19%, 3.75rem); }
	}
</style>
