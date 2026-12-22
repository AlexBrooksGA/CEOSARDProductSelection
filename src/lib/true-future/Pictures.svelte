<script lang="ts">
	/** The opening screen. Every story starts from one of these pictures. */
	import { art, lesson } from './links';
	import { gallery, puzzles } from './stories';
	import Bar from './Bar.svelte';
	let { discover }: { discover: string } = $props();
</script>

<section class="stage paper pictures">
	<Bar step="pictures" {discover} />
	<div class="frame head">
		<h1>Pick a strange picture.</h1>
		<p>About two minutes each. Any order.</p>
	</div>
	<div class="frame">
		<ul class="wall">
			{#each gallery as { step, place, tone, question, src } (step)}
				<li>
					<a class="night" href={lesson(step)}>
						<img src={art(src)} alt="" />
						<span class="words"><span class="tag {tone}">{place}</span><strong>{question}</strong></span>
					</a>
				</li>
			{/each}
		</ul>
		<section class="more" aria-labelledby="tf-more">
			<h2 id="tf-more">Quick puzzles</h2>
			{#each puzzles as [step, question, job] (step)}
				<a href={lesson(step)}><strong>{question}</strong><span>{job}</span></a>
			{/each}
		</section>
	</div>
</section>

<style>
	.head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 30px; padding-block: clamp(4px, 1svh, 12px) clamp(20px, 3.4svh, 34px); }
	.pictures h1 { text-wrap: wrap; font-size: clamp(2.7rem, min(5.25vw, 10svh), 6.2rem); letter-spacing: -0.045em; margin-left: -0.03em; }
	.head p { font-size: clamp(1.15rem, 1.56vw, 1.7rem); }
	ul { display: grid; grid-template: repeat(2, clamp(230px, 32.5svh, 400px)) / 1.527fr 1fr 1fr; gap: 20px; margin: 0; padding: 0; list-style: none; }
	li:first-child { grid-row: 1 / 3; }
	li a { position: relative; display: flex; align-items: end; height: 100%; border-radius: var(--radius-panel); overflow: hidden; color: #fff; }
	li a:hover { text-decoration: none; }
	li a:focus-visible { outline-color: var(--accent); }
	img { position: absolute; inset: 0; height: 100%; object-fit: cover; }
	.words { position: relative; width: 100%; padding: 90px 26px 24px; background: linear-gradient(0deg, #021625f7, #021625cc 45%, #02162500); }
	li:first-child .words { padding-top: 200px; padding-bottom: 30px; }
	.night .tag { color: var(--gold); }
	.night .tag.leaf { color: #b5f696; }
	.night .tag.sea { color: #8beded; }
	li strong { display: block; margin-top: 4px; font-size: clamp(1.5rem, 2.12vw, 2.5rem); line-height: 1.14; letter-spacing: -0.03em; }
	li:first-child strong { margin-top: 8px; font-size: clamp(2rem, 3.6vw, 4.2rem); line-height: 1.1; letter-spacing: -0.04em; }
	.more { display: grid; grid-template-columns: auto repeat(4, minmax(0, 1fr)); gap: 12px clamp(18px, 2.4vw, 40px); margin-block: clamp(34px, 6svh, 60px); padding-top: 18px; border-top: 1px solid var(--rule); }
	.more h2 { padding-right: 10px; }
	.more a { display: block; line-height: 1.3; }
	.more a strong { display: block; font-size: 1.12rem; }
	.more a span { color: var(--secondary); font-weight: 400; }
	@media (prefers-reduced-motion: no-preference) {
		img { transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1); }
		li a:hover img { transform: scale(1.03); }
	}
	@media (max-width: 900px) {
		ul { grid-template: none / minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
		li:first-child { grid-area: auto / 1 / auto / 3; }
		li { height: 250px; }
		li:first-child { height: 380px; }
		.words { padding-inline: 18px; }
		.more { grid-template-columns: minmax(0, 1fr); }
	}
	@media (max-width: 620px) {
		ul { grid-template-columns: minmax(0, 1fr); }
		li:first-child { grid-column: auto; }
		li { height: 210px; }
	}
</style>
