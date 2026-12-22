<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Step } from './journey';
	import { art, lesson, link as place } from './links';
	import { sources, projects, priorities, investigations, handbook } from './resources';
	import Icon from './Icon.svelte';
	let { step, heading }: { step: Step; heading: Snippet } = $props();
</script>

{@render heading()}
{#if step === 'resources'}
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
			{#each investigations as [name, description, target] (target)}
				{@const inside = target.startsWith('/')}
				<a href={inside ? place(target) : target} target={inside ? undefined : '_blank'} rel="noreferrer">
					<h2>{name} {inside ? '→' : '↗'}</h2>
					<p>{description}</p>
				</a>
			{/each}
		</div>
	</div>
{:else}
	<p class="lead">The satellite pictures and site photographs are real, and so are the greenness and ice measurements. The drawings are illustrations, and the finished example shows made-up student answers. The beach, slope and habitat exercises use invented data.</p>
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
{/if}

<style>
	.panel { font-size: 1.1rem; }
	.rule, section, .links a { border-top: 1px solid var(--rule); padding-top: 14px; }
	.project { display: flex; gap: 16px; align-items: center; color: white; }
	.project img { width: 17%; border-radius: 6px; }
	.project span { margin-left: auto; color: var(--gold); }
	.links { display: grid; gap: 14px; }
	.links p, section p { font-weight: 400; margin-top: 6px; }
	.credits { gap: 20px 36px; grid-auto-flow: column; grid-template-rows: repeat(6, auto); }
	.row { display: flex; gap: 8px 14px; flex-wrap: wrap; align-items: baseline; justify-content: space-between; }
	.row h2 { font-size: 1.13rem; margin-right: auto; }
	@media (max-width: 800px) {
		.credits { grid-template-columns: minmax(0, 1fr); grid-auto-flow: row; }
	}
</style>
