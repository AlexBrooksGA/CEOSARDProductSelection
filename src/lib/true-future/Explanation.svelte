<script lang="ts">
	import Satellite from './Satellite.svelte';
	let active = $state(0);
	let { kind }: { kind: 'satellite-basics' | 'radar' | 'example' } = $props();
	const explanations = {
		'satellite-basics': [
			['Sunlight reaches Earth', 'As Sentinel-2 orbits Earth, it passes over fields, water and forests. Each surface reflects a different mix of light.'],
			['A sensor measures reflected light', 'The sensor records separate ranges of light called bands. Some capture visible colours. Others record infrared light that our eyes can’t see.'],
			['Computers build a picture', 'Sentinel-2 sends its measurements to Earth. Computers combine red, green and blue values for each pixel, one square in the colour image.']
		],
		'radar': [
			['Send a pulse', 'Sentinel-1 carries synthetic aperture radar (SAR). It sends microwave pulses towards the slope, even at night or through clouds.'],
			['Record the echo', 'Some of the energy bounces back. Computers combine echoes from many points along the satellite’s path to build a detailed radar image.'],
			['Compare two visits', 'Scientists compare the returning waves from the same spot on different dates. Small shifts can reveal movement towards or away from the satellite. This technique is called InSAR.']
		],
		'example': [
			['I noticed…', 'Between 2010 and 2026, patch A changed from tan to dark green. Patch B stayed mostly tan.'],
			['I think…', 'I think mangroves spread because NASA reports that they returned to former rice fields here. The colours alone can’t tell me how the trees got there.'],
			['I would check…', 'I’d compare local planting records with older photographs to see whether anyone planted trees in patch A.']
		]
	};
</script>

{#if kind === 'example'}
	<div class="numbered">
		{#each explanations.example as [title, text], i}
			<section><span>{i + 1}</span><h2>{title}</h2><p>{text}</p></section>
		{/each}
	</div>
{:else}
	<div class="grid walkthrough">
		<div class="stages" role="group" aria-label="Explore the diagram">
			{#each explanations[kind] as [title, text], i}
				<button aria-pressed={active === i} onclick={() => active = i}>
					<b>{i + 1}</b>
					<span><strong>{title}</strong><span class="detail">{text}</span></span>
				</button>
			{/each}
		</div>
		<Satellite radar={kind === 'radar'} bind:active />
		<p class="mobile-detail" aria-live="polite">{explanations[kind][active]![1]}</p>
	</div>
{/if}

<style>
	.walkthrough { align-items: center; }
	.stages { display: grid; gap: 8px; }
	button {
		background: transparent; text-align: left; border: 1px solid transparent; border-radius: var(--radius-card);
		display: flex; gap: 14px; padding: clamp(12px, 1vw, 22px); cursor: pointer;
	}
	button:hover { background: var(--panel-subtle); border-color: var(--line-strong); }
	button[aria-pressed=true] { background: var(--panel); border-color: var(--accent); }
	b {
		flex: none; display: grid; place-items: center; border-radius: 50%; width: 1.9rem; height: 1.9rem;
		font: 700 0.95rem var(--font-mono); background: var(--tint); color: var(--link);
	}
	[aria-pressed=true] b { background: var(--accent); color: var(--on-accent); }
	strong { display: block; font-size: clamp(1.08rem, 1.4vw, 1.26rem); line-height: 1.5; }
	.detail, .mobile-detail { display: block; color: var(--secondary); margin-top: 4px; line-height: 1.45; font-size: clamp(1rem, 1.22vw, 1.16rem); }
	.mobile-detail { display: none; }
	@media (max-width: 800px) {
		.walkthrough { gap: 14px; }
		.stages { gap: 4px; }
		button { align-items: center; padding: 7px 10px; gap: 10px; }
		strong { font-size: 1rem; line-height: 1.25; }
		.detail { display: none; }
		.mobile-detail { display: block; margin: 0; }
	}
</style>
