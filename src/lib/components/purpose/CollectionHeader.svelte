<script lang="ts">
	import { tick } from 'svelte';
	import { app } from '$lib/state/app.svelte';
	import { cases, chair, topics, sources } from '$lib/domain/chair';
	import { application, rationale, type Collection } from '$lib/domain/collections';
	import { IMAGE_BASE } from './depth-scene';
	import { scenes, sceneForOption } from './scenes';
	import Ways from './Ways.svelte';

	let { collection: c, advanced = $bindable(false) }: { collection: Collection; advanced: boolean } = $props();
	const store = app();
	let chosen = $derived(store.explorer.application);
	let selected = $derived(application(c, chosen));
	let count = $derived(store.presented.counts.total);
	let scene = $derived(sceneForOption('env', 'topic', c.id)!);
	let photo = $derived(scenes[scene]);
	let failed = $state(false);
	// A failed server-rendered request can finish before hydration attaches onerror.
	function checkImage(img: HTMLImageElement) {
		if (img.complete && !img.naturalWidth) failed = true;
	}
	let water = $derived(c.id === 'quality' || selected?.mode === 'water');
	function refine(id?: string) {
		void store.patch((d) => {
			d.application = chosen === id ? undefined : id;
		}, 'push');
	}
	async function back(stage: string) {
		advanced = false;
		await store.explore(stage);
		await tick();
		document.querySelector<HTMLElement>('.opening h1')?.focus({ preventScroll: true });
	}
</script>

<header class="banner" class:land={c.priority === 'green'} data-scene={scene}>
	{#if !failed}
		<img use:checkImage alt="" src={IMAGE_BASE + '/' + scene + '.webp'} fetchpriority="high" onerror={() => (failed = true)} />
	{/if}
	<div class="frame">
		<nav aria-label="Explore environments">
			<button onclick={() => back(c.priority)}>← Change topic</button>
			<button onclick={() => back('themes')}>All themes</button>
		</nav>
		<div class="theme">{c.theme}</div>
		<h1 id="collection-heading" tabindex="-1">{c.title}</h1>
		<p aria-live="polite" aria-atomic="true">
			{count} candidate {count === 1 ? 'dataset' : 'datasets'}{#if store.presented.mode === 'requirements'}
				· {store.presented.counts.meetRequired} meet requirements{/if}
		</p>
		{#if !failed}
			<a
				class="credit"
				href={'https://science.nasa.gov/earth/earth-observatory/' + photo.source + '/'}
				target="_blank"
				rel="noreferrer"
				title={photo.sensor + ' · ' + photo.year + ' · ' + photo.credit}
				aria-label={photo.place + ', ' + photo.sensor + ', ' + photo.year + ' ' + photo.note + '. NASA Earth Observatory. ' + photo.credit}
			>
				{photo.place}{photo.note ? ' · ' + photo.note : ''} · NASA Earth Observatory ↗
			</a>
		{/if}
	</div>
</header>

<div class="frame controls">
	<div class="filters">
		<strong>Refine by application</strong>
		<div class="apps" role="group" aria-label="Refine by application">
			<button aria-pressed={!chosen} onclick={() => refine()}>All</button>
			{#each c.apps as a (a.id)}
				<button aria-pressed={chosen === a.id} onclick={() => refine(a.id)}>{a.name}</button>
			{/each}
		</div>
		<button class="advanced" aria-expanded={advanced} onclick={() => (advanced = !advanced)}>
			<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
				<path d="M2 6h3m4 0h9M2 14h9m4 0h3" /><circle cx="7" cy="6" r="2" /><circle cx="13" cy="14" r="2" />
			</svg>
			Advanced filters
		</button>
	</div>
	{#if count === 0}
		<p class="empty" role="status">
			{#if water && !store.available.some((p) => p.product_family === 'Aquatic Reflectance')}No assessed Aquatic Reflectance datasets are available here.
				{#if chosen === 'turbidity'}A turbidity estimate would also need local sediment samples.{:else if chosen === 'blooms'}Water colour alone cannot
					identify a harmful species.{:else}Land reflectance cannot substitute for water measurements.{/if}{:else}No candidates match these filters. Try a
				broader application or remove a restriction.{/if}
		</p>
	{/if}
	{#if count > 0 && (c.id === 'ocean' || c.id === 'ice')}
		<p class="check">
			{c.id === 'ocean' ? 'Check offshore coverage and ocean masks before use.' : 'Check coverage at your latitude and season before use.'}
		</p>
	{/if}
	<details>
		<summary>How these datasets were selected</summary>
		<div class="guide">
			<div>
				<h2>What the measurements tell you</h2>
				<ul>
					{#each rationale(c, chosen) as reason}<li>{reason}</li>{/each}
				</ul>
				<p>{c.check}</p>
				{#if store.presented.mode === 'browse' && count > 0}<p>
						Where available, examples from Landsat, Sentinel-1 and Sentinel-2 appear first, followed by other candidates by name. This order is
						illustrative. Set preferences in Advanced filters to change the order.
					</p>{/if}
				{#if selected?.subject}<p>{cases[selected.subject].action}</p>{/if}
				{#if c.id === 'ice' || c.id === 'ocean'}
					<p>We shortlisted records by measurement type and reported service area. Confirm the footprint and acquisition mode with the provider.</p>
					<a
						href="https://www.esa.int/articles/about-us/directorates/earth-observation-programmes/copernicus/sentinel-1/instrument"
						target="_blank"
						rel="noreferrer"
					>
						ESA · Radar acquisition modes ↗
					</a>
					{#if c.id === 'ice'}<a href="https://nsidc.org/learn/parts-cryosphere/sea-ice/science-sea-ice" target="_blank" rel="noreferrer">
							NSIDC · Observing sea ice ↗
						</a>{/if}
				{/if}
				<p>
					Illustrative guidance · unreviewed pilot {chair.version}. CEOS Analysis Ready Data assessment checks product specifications. Check local
					coverage, quality and suitability independently.
				</p>
				<a href={sources['CEOS Analysis Ready Data · Specifications']} target="_blank" rel="noreferrer">CEOS-ARD specifications ↗</a>
				{#if water || c.id === 'ocean' || c.id === 'ice'}<a href="https://database.eohandbook.com/" target="_blank" rel="noreferrer">
						Explore the wider CEOS Database ↗
					</a>{/if}
			</div>
			<div>
				<h2>Explore in more detail</h2>
				{#if topics[c.id]?.[1].length}
					<button class="button" onclick={() => store.begin('env')}>Refine with guided questions →</button>
				{/if}
				<Ways />
				<button class="button plain" onclick={() => store.explore('all')}>Browse all products →</button>
			</div>
		</div>
	</details>
</div>

<style>
	.banner {
		isolation: isolate;
		position: relative;
		background: #052238;
		color: white;
		--tone: #90f6ec;
	}
	.banner[data-scene='woodland'] img {
		width: 108%;
		max-width: none;
		object-position: center 45%;
	}
	.banner {
		overflow: hidden;
	}
	.banner.land {
		--tone: #bcffa3;
	}
	.banner img,
	.banner:after {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		z-index: -2;
	}
	.banner:after {
		content: '';
		background: linear-gradient(90deg, #021727f5 0%, #021727ce 32%, #02172712 78%), linear-gradient(0deg, #021727a6, transparent 50%);
		z-index: -1;
	}
	.banner .frame {
		position: relative;
		padding-block: clamp(7px, 2svh - 10px, 24px) clamp(24px, 4svh - 10px, 52px);
	}
	nav {
		display: flex;
		gap: 22px;
		margin-bottom: 12px;
	}
	nav button,
	.controls button:not(.button) {
		font: inherit;
		font-weight: 600;
		min-height: 44px;
		cursor: pointer;
		color: inherit;
		background: none;
		border: 0;
		padding: 0;
	}
	nav button:hover {
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.banner :focus-visible {
		outline: 2px solid white;
		outline-offset: 3px;
	}
	.theme {
		font-size: 14px;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--tone);
	}
	h1 {
		margin: 4px 0 6px;
		color: inherit;
		font-size: clamp(1.875rem, 3.1vw, 3.3rem);
		letter-spacing: -0.04em;
		line-height: 1.08;
	}
	h1:focus {
		outline: none;
	}
	.banner p {
		font-size: 1.0625rem;
		color: inherit;
	}
	.credit {
		position: absolute;
		bottom: 16px;
		right: 0;
		color: inherit;
		font-size: 13px;
		text-decoration: none;
		text-shadow: 0 1px 5px #001727;
		background: #021727aa;
		border-radius: 5px;
		padding: 4px 8px;
	}
	.credit:hover {
		text-decoration: underline;
	}
	.controls {
		padding-top: 18px;
	}
	.filters,
	.apps,
	.advanced {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
	.filters .apps {
		flex: 1 1 auto;
	}
	.filters {
		justify-content: space-between;
	}
	.filters strong {
		margin-right: 8px;
	}
	.controls .apps button,
	.controls button.advanced {
		border: 1px solid var(--line-strong);
		border-radius: 30px;
		padding: 0 1rem;
		font-size: 0.9375rem;
	}
	.controls .apps button {
		min-width: 44px;
	}
	.controls .apps button:hover,
	.controls button.advanced:hover {
		border-color: var(--accent);
		background: var(--accent-soft);
		color: var(--accent-text);
	}
	.controls .apps button[aria-pressed='true'],
	.controls button.advanced[aria-expanded='true'] {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--accent);
	}
	.controls button.advanced {
		border-radius: var(--radius-control);
		background: var(--panel);
	}
	summary {
		cursor: pointer;
		width: fit-content;
		font-size: 0.9375rem;
		font-weight: 600;
		color: var(--accent-text);
		padding-block: 12px;
	}
	summary:hover {
		text-decoration: underline;
	}
	.guide {
		display: grid;
		grid-template-columns: 2fr 1fr;
		gap: 32px;
		line-height: 1.5;
		padding: 12px 0 24px;
		border-bottom: 1px solid var(--line);
		margin-bottom: 18px;
	}
	.guide > div {
		display: grid;
		gap: 12px;
		align-content: start;
		justify-items: start;
		min-width: 0;
	}
	.guide h2 {
		font-size: 19px;
	}
	ul {
		margin: 0;
		padding-left: 20px;
	}
	.check {
		margin-top: 12px;
		color: var(--text-secondary);
	}
	.empty {
		font-weight: 600;
		margin-top: 16px;
	}
	@media (max-width: 960px) {
		.filters strong {
			margin-right: 0;
			font-size: 15px;
		}
		.filters .apps {
			width: 100%;
			order: 3;
			gap: 6px;
		}
		.controls .apps button {
			padding-inline: 10px;
		}
		.controls button.advanced {
			font-size: 14px;
		}
		.guide {
			grid-template-columns: 1fr;
		}
		.banner:after {
			background: linear-gradient(90deg, #03192ef5, #03192e87 76%, #03192e44);
		}
		.credit {
			position: static;
			display: inline-block;
			background: transparent;
			padding: 0;
			margin-top: 10px;
			font-size: 12px;
		}
		.banner .frame {
			padding-bottom: 14px;
		}
		nav {
			margin-bottom: 6px;
		}
		.controls {
			padding-top: 2px;
		}
		.controls .apps button,
		.controls button.advanced {
			padding-inline: 9px;
			font-size: 14px;
		}
		.controls button.advanced {
			border: none;
			background: transparent;
			padding-inline: 0 6px;
			color: var(--accent-text);
		}
		.controls button.advanced[aria-expanded='true'] {
			padding-left: 8px;
		}
		.filters {
			gap: 4px;
		}
		summary {
			padding-block: 10px;
		}
	}
</style>
