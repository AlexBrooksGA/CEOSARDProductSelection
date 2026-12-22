<script lang="ts">
	import SlopeChart from './SlopeChart.svelte';
	import Diagram from './Diagram.svelte';
	import type { Snippet } from 'svelte';
	import type { Step } from './journey';
	import { art, lesson } from './links';
	import { site } from './resources';
	import Explanation from './Explanation.svelte';
	import Fields from './Fields.svelte';
	let period = $state(0);
	let { step, heading }: { step: Step; heading: Snippet } = $props();
	const jobs = [
		['beach', 'Ghana.svg', 'Ghana', 'Coastal planner', 'Measure a gap', 'Find where the water’s edge has moved closer to a road.'],
		['slope-site', 'Norway.svg', 'Norway', 'Geologist', 'Plot a trend', 'Compare radar readings to decide which slope needs a closer look.'],
		['habitat', 'Surrey.svg', 'Surrey, UK', 'Ecologist', 'Check a map', 'Use field notes to decide which habitat label needs another check.']
	] as const;
	const tasks = {
		beach: ['Teams in Ghana compared shorelines from 1991 to 2023. Try it with two imaginary beaches. The tide and scale are the same in all four views.', 'Which beach lost more space between the water and the road? Use both readings to calculate the change in metres.'],
		readings: ['Select the readings in the table to plot both slopes, or draw them on graph paper. Put visits 1–4 along the bottom and movement in millimetres up the side.', 'Which slope keeps moving towards the satellite? Give two readings in millimetres to support your choice.'],
		habitat: ['In Surrey, volunteers recorded what grew in small plots. The Space4Nature team used surveys and satellite images to map habitats.', 'Compare the map with an independent volunteer’s notes. Where do the labels disagree? Name the plot and both labels.']
	};
	const activities = {
		'shoreline': {
			answer: 'At A, the gap narrowed from 60 to 40 metres. That’s 20 metres less space between the road and the water. At B, the gap stayed at 50 metres.',
			artwork: 'Ghana.svg',
			project: 'In Keta, Ghana, researchers walked the shore to check erosion and record damage. Planners use this evidence to decide where to act first.',
			title: 'Measure a moving shoreline',
			figure: '20-Shoreline-model.svg',
			alt: 'Two string positions on the same desk. Three rulers measure from the desk edge, representing a road.',
			task: 'Lay string on a desk to make a shoreline. Use a ruler to measure from three spots on the desk edge. Move one end closer and measure again from the same spots.',
			question: 'Where did the gap shrink most?'
		},
		'field-check': {
			answer: 'The map says grassland, but the volunteer recorded heathland at B. Check the date and location before changing the map. Either record could be out of date.',
			artwork: 'Surrey.svg',
			project: 'In Surrey, volunteers surveyed over 1,000 plots. Scientists combined their notes with satellite images and soil data to map habitats.',
			title: 'Check a habitat sketch',
			figure: '26-Habitat-sketch.svg',
			alt: 'Two sketches show the same patch marked as grass and as shrubs.',
			task: 'Sketch a schoolyard, garden or shared photo. Give a partner an unlabelled copy. Label the same patch separately, then compare your answers.',
			question: 'If the labels differ, what could explain it?'
		}
	};
</script>

{#snippet project(text: string)}
	<div class="project">
		<div class="tag">From the real project</div>
		<p>{text}</p>
	</div>
{/snippet}

{#if step === 'careers'}
	{@render heading()}
	<p class="lead">Choose one job. Use the evidence to make a decision and explain it to a partner.</p>
	<div class="grid three">
		{#each jobs as [target, picture, place, job, task, prompt]}
			<a class="job" href={lesson(target)}>
				<img src={art(picture)} alt="" />
				<span class="badge">{place}</span>
				<h2>{job}</h2>
				<h3>{task}</h3>
				<p>{prompt}</p>
				<strong>Try this job →</strong>
			</a>
		{/each}
	</div>
{:else if step === 'slope-site'}
	{@render heading()}
	<div class="grid site">
		<div class="photos">
			<figure>
				<img src={art('gamanjunni-cliff.jpg')} alt="Gámanjunni 3 cliff with the sliding area outlined and north on the left." />
				<figcaption>View of the cliff</figcaption>
			</figure>
			<figure>
				<svg viewBox="0 0 1006 756" role="img" aria-label="View across the slope with north on the right. An arrow marks open cracks along the red dashed line.">
					<image href={art('gamanjunni-top.jpg')} width="1006" height="756" />
					<path d="M740 512L814 371L796 380M814 371L817 392" fill="none" stroke="#ffda88" stroke-width="6" />
					<rect x="500" y="486" width="246" height="62" fill="#061e2e" rx="10" />
					<text x="623" y="529" font-size="33" text-anchor="middle" fill="white" font-weight="600">Open cracks</text>
				</svg>
				<figcaption>View across the top</figcaption>
			</figure>
		</div>
		<div class="stack">
			<section><h2>Gámanjunni 3</h2><p>Part of this slope is slowly sliding towards the valley. The photos face different ways. Check where the north marker (N) sits in each one.</p></section>
			<section class="cracks"><h2 class="tag">Look for the cracks</h2><p>“Åpne sprekker” means open cracks. Can you tell from a single photo whether they’re getting wider? What would you measure again?</p></section>
			<a href={site} target="_blank" rel="noreferrer">View the site on NVE ↗</a>
		</div>
	</div>
{:else if step === 'radar'}
	{@render heading()}
	<Explanation kind="radar" />
{:else if step === 'shoreline' || step === 'field-check'}
	{@const activity = activities[step]}
	<div class="grid">
		<div class="copy">
			{@render heading()}
			<p>{activity.answer}</p>
			<div>
				<img class="landscape" src={art(activity.artwork)} alt="" />
				{@render project(activity.project)}
			</div>
		</div>
		<div class="panel night">
			<div class="tag">Try it at school or at home</div>
			<h2>{activity.title}</h2>
			<img src={art(activity.figure)} alt={activity.alt} />
			<p>{activity.task}</p>
			<strong class="ask">{activity.question}</strong>
		</div>
	</div>
{:else if step === 'slope-graph'}
	<div class="columns">
		<div class="copy">
			{@render heading()}
			<p>Slope B moves another 2 mm towards the satellite at each visit. It reaches 6 mm at visit 4. Slope A returns to zero after a small shift.</p>
			<strong class="ask">Select a visit to compare both readings. Can you calculate a monthly rate without knowing the dates?</strong>
			{@render project('At Gámanjunni 3, scientists check satellite results against instruments on the slope. A movement map alone cannot predict a landslide.')}
		</div>
		<SlopeChart />
	</div>
{:else if step === 'beach' || step === 'readings' || step === 'habitat'}
	<div class="columns task">
		<div class="copy">
			{@render heading()}
			<p>{tasks[step][0]}</p>
			<strong>{tasks[step][1]}</strong>
		</div>
		{#if step === 'beach'}
			<Diagram src={art('19-Beach-distances.svg')} alt="Invented Ghana data at the same scale and tide. Distance from road to shoreline at beach A, earlier 60 m, later 40 m. At beach B, earlier 50 m, later 50 m.">
				<div class="beach night">
					<div class="tag">Invented practice data · Ghana</div>
					<h2>How far is the shoreline from the road?</h2>
					<div class="periods">
						{#each ['Earlier', 'Later'] as label, i}
							<button aria-pressed={period === i} onclick={() => period = i}>{label}</button>
						{/each}
					</div>
					<div class="beaches">
						{#each ['Beach A', 'Beach B'] as name, i}
							<figure>
								<figcaption>{name}</figcaption>
								<svg viewBox={[(i ? 374 : 29) + 162 * period, 158, 152, 257].join(' ')} aria-hidden="true">
									<image href={art('19-Beach-distances.svg')} width="721" height="535" />
								</svg>
							</figure>
						{/each}
					</div>
					<p aria-live="polite">{period ? 'Later' : 'Earlier'} · Beach A {period ? 40 : 60} m · Beach B 50 m</p>
				</div>
			</Diagram>
		{:else if step === 'readings'}
			<div class="practice"><SlopeChart practice /></div>
		{:else}
			<div class="panel night">
				<div class="tag">Invented practice data <span>Surrey, UK</span></div>
				<table class="records">
					<caption>Do the two records agree?</caption>
					<thead><tr><th>Plot</th><th>Map label</th><th>Field notes</th></tr></thead>
					<tbody>
						<tr><th scope="row">A</th><td>Grassland</td><td>Grassland</td></tr>
						<tr><th scope="row">B</th><td>Grassland</td><td>Heathland</td></tr>
					</tbody>
				</table>
				<div class="heath">
					<img src={art('Surrey.svg')} alt="Purple heather lining a sandy path" />
					<section><h3>What is heathland?</h3><p>Heathland often has low shrubs such as heather. The drawing shows what that habitat can look like.</p></section>
				</div>
			</div>
		{/if}
		<div class="response"><Fields ids={[step]} /></div>
	</div>
{/if}

<style>
	.beach { display: grid; gap: 14px; background: #0a2738; border-radius: var(--radius-panel); padding: clamp(12px, 1.65vw, 30px); }
	.beach .tag { border-bottom: 1px solid var(--rule); padding-bottom: 12px; }
	.periods, .beaches { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; text-align: center; }
	.periods button { background: transparent; border: 1px solid #7895a1; border-radius: var(--radius-control); min-height: 44px; cursor: pointer; font-weight: 600; }
	.periods button:hover { border-color: var(--gold); }
	.periods [aria-pressed=true] { color: #061e2e; background: var(--gold); border-color: var(--gold); }
	.beaches figcaption { margin: 0 0 8px; font-weight: 600; font-size: 1.1rem; color: white; }
	.beaches svg { display: block; width: min(100%, 20svh, 240px); margin: auto; overflow: hidden; }
	.beach p { text-align: center; }
	.job { position: relative; display: flex; flex-direction: column; color: var(--ink); }
	.job img, .landscape, .heath img, .photos img, .photos svg { border-radius: 12px; display: block; width: 100%; }
	.job h2 { font-size: 1.8rem; margin-block: 16px 8px; }
	.job p { font-weight: 400; margin-bottom: 24px; }
	.job strong { margin-top: auto; color: var(--link); }
	.site { grid-template-columns: 69fr 29fr; }
	.photos { display: grid; grid-template-columns: 297fr 574fr; gap: 14px; }
	.photos figcaption, .heath h3 { font-weight: 600; color: var(--link); }
	.site .stack { justify-content: space-between; font-size: 1.1rem; }
	.site p, .project p, .heath p { margin-top: 10px; }
	.cracks { border-top: 1px solid var(--rule); padding-top: 20px; }
	.landscape { aspect-ratio: 4.7; object-fit: cover; margin-bottom: 20px; }
	.project, .panel { font-size: 1.1rem; }
	.panel h2 { font-size: 1.65rem; }
	.task .panel, .task .practice, .task > :global(.figure) { grid-column: 2; grid-row: 1/3; align-content: space-between; }
	.panel .tag span { margin-left: auto; color: var(--secondary); }
	.response { align-self: end; color: var(--link); font-size: 1.05rem; }
	table { border-collapse: collapse; text-align: left; width: 100%; }
	caption { border-top: 1px solid var(--rule); text-align: left; font-size: 1.2em; padding-block: 14px; font-weight: 600; }
	td, th { border-bottom: 1px solid var(--rule); padding: 5px; }
	.records td, .records th { padding: 16px 10px; }
	.records thead { background: #153d4d; color: var(--gold); }
	.heath { display: grid; grid-template-columns: 38fr 58fr; gap: 20px; }
	.heath img { object-fit: cover; height: 100%; }
	@media (max-width: 800px) {
		.site { grid-template-columns: minmax(0, 1fr); }
		.task .panel, .task .practice, .task > :global(.figure) { grid-area: auto; }
	}
	@media (max-width: 540px) {
		.photos, .heath { grid-template-columns: 1fr; }
		.records td, .records th { padding: 12px 3px; }
		table { font-size: 0.95rem; }
	}
</style>
