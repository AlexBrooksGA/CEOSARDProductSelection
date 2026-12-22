<script lang="ts">
	import { sections, screens } from './journey';
	import { art, lesson } from './links';
	import Icon from './Icon.svelte';
	let { discover }: { discover: string } = $props();
	const options = [
		['Patterns', 'kansas.jpg', 'Explain the circles in Kansas.'],
		['Pixels', 'greenland.jpg', 'Test what a pixel can show.'],
		['Change', 'coast-thumbnail.jpg', 'Compare two river images.'],
		['Careers', 'Norway.svg', 'Make a decision for a field team.']
	] as const;
</script>

<div class="night intro">
	<div class="frame grid">
		<div class="stack">
			<div class="tag">{screens.start.tag}</div>
			<h1>What can you tell <em>from space?</em></h1>
			<p class="lead">Read satellite images of farms, sea ice and a river. Finish with a three-line report on what changed, what might explain it and what you’d check next.</p>
			<div class="launch">
				<a class="pill" href={lesson('satellite-basics')}>{screens.start.next[1]}</a>
				<p><Icon name="people" /> Solo or in pairs　/　Type or write</p>
			</div>
		</div>
		<figure>
			<img src={art('kansas.jpg')} alt="A patchwork of fields in south-west Kansas, seen from space" />
			<span class="badge">Kansas　/　USA</span>
			<figcaption>Before you start, what shape keeps repeating?</figcaption>
		</figure>
	</div>
</div>
<div class="frame activities">
	<div class="row"><h2>Or choose one activity</h2><p>Select Start to return here at any time.</p></div>
	<div class="choices">
		{#each options as [name, image, detail]}
			<a href={lesson(sections[name])}>
				<img src={art(image)} alt="" />
				<h3><Icon {name} />{name}</h3>
				<p>{detail}</p>
			</a>
		{/each}
	</div>
	<div class="row end">
		<a href={discover}>Back to Discover</a>
		<a href={lesson('teachers')}>For teachers　/　Lesson options and materials</a>
	</div>
</div>

<style>
	.intro { display: grid; grid-template-columns: minmax(0, 1fr); position: relative; isolation: isolate; }
	h1 { font-size: clamp(2.4rem, 4vw, 4.2rem); }
	em { display: block; color: var(--gold); font-style: normal; }
	@media (min-width: 901px) {
		.intro figure { position: static; }
		.intro figure img { inset: 0 0 0 auto; width: 72%; z-index: -2; object-position: center 53%; }
		.intro::before { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(90deg, #021825 28%, #021825f5 40%, #021825ae 54%, transparent 73%); }
		.intro .grid { position: static; }
		.intro .stack { max-width: 39rem; }
		.intro figcaption, .intro figure .badge { left: auto; right: max(2rem, (100vw - min(var(--frame-width), var(--content-max))) / 2); background: #061e2ee6; }
		.intro figcaption { max-width: 35%; }
	}
	.intro .grid { grid-template-columns: 54fr 43fr; padding-block: clamp(22px, 3svh, 60px); }
	.intro .stack { gap: clamp(15px, 1.7svh, 28px); justify-content: center; padding-block: 10px; }
	.intro .tag { color: #95e6d9; font-size: 0.92rem; }
	.intro .lead { margin: 0; max-width: 56ch; text-wrap: balance; font-size: clamp(1.13rem, 1.6vw, 1.42rem); }
	.launch, .row { display: flex; align-items: center; flex-wrap: wrap; gap: 12px 20px; }
	.launch { margin-top: 12px; }
	figure { position: relative; min-height: clamp(275px, min(19vw, 34svh), 520px); overflow: hidden; border-radius: var(--radius-panel); }
	figure img { position: absolute; width: 160%; height: 100%; right: 0; object-fit: cover; object-position: center 44%; }
	figure .badge { top: 18px; left: 18px; font: 14px var(--font-mono); text-transform: uppercase; }
	figcaption { position: absolute; inset: auto 18px 18px; border-radius: var(--radius-card); background: #061e2e; color: white; padding: 12px 16px; font-size: 1.13rem; font-weight: 600; }
	.activities { padding-top: clamp(26px, 3svh, 52px); }
	.row { justify-content: space-between; }
	.row h2 { font-size: 1.8rem; }
	.choices { display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(16px, 1.6vw, 38px); margin-block: 1.1rem 1.6rem; }
	.choices img { aspect-ratio: 3.1; object-fit: cover; border-radius: var(--radius-card); }
	.choices h3 { display: flex; align-items: center; gap: 10px; margin: 12px 0 6px; color: var(--ink); font-size: 1.5rem; }
	.choices h3 :global(svg) { color: var(--link); width: 1.1em; }
	.choices a:hover { text-decoration: none; }
	.choices a:hover h3 { color: var(--link); text-decoration: underline; text-underline-offset: 4px; }
	.choices a:hover img { box-shadow: var(--shadow-hover); }
	.choices p { font-weight: 400; font-size: 1.06rem; }
	.end { border-top: 1px solid var(--rule); padding-block: 12px; }
	.end a { padding-block: 10px; }
	@media (min-width: 1500px) and (min-height: 950px) {
		.choices img { aspect-ratio: 2.65; }
	}
	@media (max-width: 900px) {
		.intro .grid { grid-template-columns: 1fr; }
		h1 { font-size: clamp(2.1rem, 6vw, 3rem); }
		.choices { grid-template-columns: repeat(2, 1fr); }
		figure { min-height: 220px; }
	}
	@media (max-width: 470px) {
		.choices { grid-template-columns: 1fr; }
		.launch p { font-size: 14px; }
	}
</style>
