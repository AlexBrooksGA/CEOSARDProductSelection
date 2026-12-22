<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Step } from './journey';
	import { art, lesson } from './links';
	import { sources, projects, priorities, investigations, lessons, handbook } from './resources';
	import Fields from './Fields.svelte';
	import Icon from './Icon.svelte';
	let { step, heading }: { step: Step; heading: Snippet } = $props();
</script>

{@render heading()}
{#if step === 'exit-ticket'}
	<p class="lead">Pick one activity. Type a short answer to each question or use paper, then compare with a partner.</p>
	<div class="grid exit">
		<Fields ids={['observe', 'limit', 'test']} />
		<div class="night panel">
			<div class="tag">Check your answers</div>
			<h2>Could a partner find your clue?</h2>
			<p>Show them the image, map or graph you used. Ask them to point to the evidence for your answer.</p>
			<p class="rule">Use paper or download your own copy to keep typed answers when you close this tab.</p>
		</div>
	</div>
{:else if step === 'resources'}
	<p class="lead">Pick a project to read about or try one of these investigations with a partner.</p>
	<div class="grid">
		<div class="night panel">
			<div class="tag">CEOS   /   EARTH OBSERVATION HANDBOOK 2026</div>
			<h2>Meet the real teams</h2>
			{#each projects as [picture, name, link]}
				<a class="project" href={link} target="_blank" rel="noreferrer">
					<img src={art(picture)} alt="" />{name}<span>↗</span>
				</a>
			{/each}
			<a class="rule" href={handbook} target="_blank" rel="noreferrer"><Icon name="book" /> Read the full Handbook PDF ↗</a>
		</div>
		<div class="links">
			{#each investigations as [name, description, link]}
				<a href={link} target="_blank" rel="noreferrer">
					<h2>{name} ↗</h2>
					<p>{description}</p>
				</a>
			{/each}
		</div>
	</div>
{:else if step === 'sources'}
	<p class="lead">The satellite images and site photographs are real. The diagrams are illustrations and the career exercises use invented data.</p>
	<div class="grid credits">
		{#each sources as source}
			<section>
				<div class="row">
					<h2>{source.title}</h2>
					{#each source.links as [name, link]}
						<a href={link} target="_blank" rel="noreferrer">{name} ↗</a>
					{/each}
				</div>
				<p>{source.credit}</p>
			</section>
		{/each}
	</div>
	<div class="rule row">
		{#each priorities as [name, link]}
			<a href={link} target="_blank" rel="noreferrer">{name} ↗</a>
		{/each}
		<a href={lesson('teachers')}>For teachers →</a>
	</div>
{:else}
	<p class="lead">Students use an image or measurement to support a claim, identify its limits and suggest an independent check.</p>
	<div class="grid">
		<div class="links">
			{#each lessons as [target, name, description]}
				<a href={lesson(target)}><h2>{name} →</h2><p>{description}</p></a>
			{/each}
		</div>
		<div class="night panel">
			<h2 class="tag">What to have ready</h2>
			<p>Paper and a pencil for each pair. Add a ruler and string for coastal planning, graph paper for geology or a shared photo for ecology.</p>
			<h2 class="tag rule">What to look for</h2>
			<p>A strong report names both dates and a visible change, uses NASA’s account to interpret it and identifies something the pictures alone cannot prove.</p>
			<a href={lesson('exit-ticket')}>Open the exit ticket →</a>
		</div>
	</div>
{/if}

<style>
	.panel { font-size: 1.1rem; }
	.exit { grid-template-columns: 57fr 39fr; font-size: 1.18rem; }
	.rule, section, .links a { border-top: 1px solid var(--rule); padding-top: 14px; }
	.project { display: flex; gap: 16px; align-items: center; color: white; }
	.project img { width: 17%; border-radius: 6px; }
	.project span { margin-left: auto; color: var(--gold); }
	.links { display: grid; gap: 14px; }
	.links p, section p { font-weight: 400; margin-top: 6px; }
	.credits { gap: 20px 36px; grid-auto-flow: column; grid-template-rows: repeat(3, auto); }
	.row { display: flex; gap: 8px 14px; flex-wrap: wrap; align-items: baseline; justify-content: space-between; }
	.row h2 { font-size: 1.13rem; margin-right: auto; }
	@media (max-width: 800px) {
		.credits, .exit { grid-template-columns: minmax(0, 1fr); grid-auto-flow: row; }
	}
</style>
