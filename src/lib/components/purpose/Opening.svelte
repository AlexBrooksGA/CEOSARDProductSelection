<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { scenes, selectedScene, sceneForOption, nextThemeScene, type Scene } from './scenes';
	import { app } from '$lib/state/app.svelte';
	import { candidates, collectionFor } from '$lib/domain/collections';
	import { cases, chair, topics, sources } from '$lib/domain/chair';
	import { questions, unanswered, label, signal, discoveryTopic, type Method, type Study, type Key } from '$lib/domain/pilot';
	import StudyLimits from './StudyLimits.svelte';
	import { describeCriterion } from '$lib/domain/criteria';
	import type { CriterionName } from '$lib/domain/types';
	import { metadataFilter } from '$lib/domain/filters';
	import { groupAndSort } from '$lib/domain/matching';
	import { presentResults } from '$lib/domain/presentation';
	import { matchingCriteria, toFilterState } from '$lib/domain/explorer';
	import { IMAGE_BASE } from './depth-scene';
	import Ways from './Ways.svelte';
	let { method }: { method: Method } = $props();
	const store = app();
	let quick = $derived(method === 'env' && !store.explorer.guide);
	let stage = $derived(store.explorer.explore);
	let subcategories = $derived(quick && (stage === 'blue' || stage === 'green'));
	let s: Study = $derived(quick ? (subcategories ? { priority: stage } : {}) : store.pilotDraft);
	let paper = $derived(store.explorer.look === 'b');
	let editing = $state<Key>();
	let undo = $state<Study>();
	let qs = $derived(questions(method, s));
	let q = $derived(qs.find((x) => x.key === editing) ?? unanswered(method, s));
	let first = $derived(q?.key === qs[0]?.key && !editing);
	let gap = $derived(method === 'env' && discoveryTopic(s) && !q);
	let plan = $derived(store.studyPlan(method, s));
	let current = $derived(s.subject ? cases[s.subject] : null);
	let preview = $derived.by(() => {
		const criteria = matchingCriteria(plan.next);
		const included = metadataFilter(store.available, toFilterState(plan.next));
		return presentResults(groupAndSort(included, { criteria }), criteria);
	});
	let hovering = $state<string>();
	let focused = $state<string>();
	let previews = $state<Record<string, Scene>>({});
	let committed = $state<{ id: string; scene: Scene }>();
	let baseScene = $derived(selectedScene(method, s));
	let selected = $derived(committed?.id === baseScene ? committed.scene : baseScene);
	let active = $derived(hovering ?? focused);
	let requested = $derived((active && q ? (q.key === 'priority' ? previews[active] : sceneForOption(method, q.key, active)) : undefined) ?? selected);
	let shown = $state(untrack(() => selected));
	let previous = $state<Scene>();
	let photo = $derived(scenes[shown]);
	let failed = $state(false);
	const src = (id: Scene) => IMAGE_BASE + '/' + id + '.webp';

	function checkImage(node: HTMLImageElement) {
		if (node.complete && !node.naturalWidth) failed = true;
	}

	// Retain the last decoded frame while loading. A slow response must never
	// replace a later choice, even if the pointer crossed several rows at once.
	$effect(() => {
		const next = requested;
		const instant = prefersReducedMotion.current;
		if (next === untrack(() => shown)) return;
		let cancelled = false;
		const image = new Image();
		image.src = src(next);
		image.decode().then(
			() => {
				if (cancelled) return;
				previous = instant || failed ? undefined : shown;
				shown = next;
				failed = false;
			},
			() => {
				if (!cancelled && next === selected) {
					previous = undefined;
					shown = next;
					failed = true;
				}
			}
		);
		return () => {
			cancelled = true;
		};
	});
	function previewOption(id: string) {
		if (q?.key === 'priority' && active !== id) previews[id] = nextThemeScene(id);
	}
	function showOption(e: PointerEvent, id: string) {
		// A new row can appear underneath the stationary pointer after a click.
		if (e.pointerType !== 'touch' && !e.buttons && hovering !== id) {
			previewOption(id);
			hovering = id;
		}
	}
	let heading: HTMLHeadingElement;
	let answered = $derived(qs.filter((x) => s[x.key] && x.options.some(([id]) => id === s[x.key])));
	let carried = $derived((Object.keys(s) as Key[]).filter((k) => !answered.some((a) => a.key === k)));
	async function focus() {
		hovering = focused = undefined;
		await tick();
		heading?.focus({ preventScroll: true });
		window.scrollTo(0, 0);
	}
	async function navigate(stage: string, interest?: string) {
		await store.explore(stage, interest);
		await focus();
		document.getElementById('collection-heading')?.focus({ preventScroll: true });
	}
	function choose(key: Key, id: string) {
		if (key === 'priority') {
			// Taps have no hover. Draw once on tap, or keep the current preview.
			committed = { id, scene: active === id ? previews[id]! : nextThemeScene(id) };
		}
		if (quick) {
			void navigate(id);
			return;
		}
		undo = s;
		store.saveStudy({ ...s, [key]: id });
		editing = undefined;
		void focus();
	}
	async function apply() {
		await store.applyStudy(method, s);
		await tick();
		window.scrollTo(0, 0);
		document.getElementById('study-heading')?.focus({ preventScroll: true });
	}
	function back() {
		editing = editing ? undefined : answered.at(-1)?.key;
		void focus();
	}
</script>

{#snippet satellite()}
	<div class="scene" data-scene={shown} aria-hidden="true">
		{#if !failed}
			{#if previous}<img src={src(previous)} alt="" />{/if}
			{#key shown}
				<img
					use:checkImage
					class:entering={!!previous}
					src={src(shown)}
					alt=""
					fetchpriority="high"
					onanimationend={() => (previous = undefined)}
					onerror={() => (failed = true)}
				/>
			{/key}
		{/if}
	</div>
{/snippet}
<section class="opening" class:quick class:subcategories class:paper class:review={!q}>
	{#if !paper}{@render satellite()}{/if}
	<div class="frame wrap">
		<div class="toolbar">
			{#if subcategories}<button class="back" onclick={() => navigate('themes')}>← Back</button>{:else}<Ways integrated />{/if}
			<button class="browse" onclick={() => (quick ? navigate('all') : store.skipJourney())}>
				{store.explorer.purpose || store.discovery || store.collection ? 'Back to results' : 'Browse all products'} <span aria-hidden="true">↗</span>
			</button>
		</div>

		<div class="composition">
			<div class="copy">
				{#if subcategories}<div class="eyeline" class:land={stage === 'green'}>{chair.priorities[stage!]?.label}</div>{:else if !first}
					<div class="trail">
						{#if answered.length}<button onclick={back}>{editing ? 'Cancel edit' : '← Back'}</button>{/if}
						{#each answered as a}
							<button
								class:active={editing === a.key}
								onclick={() => {
									editing = a.key;
									void focus();
								}}
							>
								{label(a.key, s[a.key]!)}
							</button>
						{/each}
						{#if undo}<button
								onclick={() => {
									store.saveStudy(undo!);
									undo = undefined;
									editing = undefined;
									void focus();
								}}
							>
								Undo
							</button>{/if}
					</div>
				{/if}
				{#if carried.length}
					<p class="kept">Saved from your other answers · {carried.map((k) => label(k, s[k]!)).join(' / ')}. Only compatible answers apply.</p>
				{/if}
				{#if first && paper}<div class="eyeline">Earth observation data guide</div>{/if}
				<h1 bind:this={heading} tabindex="-1" class:hero={first && !paper}>
					{#if first && !paper}Find Earth observation data <em>for your work</em>{:else if q}{q.title}{:else if gap}{topics[
							s.topic!
						]?.[0]}{:else}{current?.name}{/if}
				</h1>
				{#if q}
					{#if !subcategories}<p class="intro">
							{quick
								? 'Choose an environment to find and compare satellite datasets.'
								: first && !paper
									? 'Explore what satellites can measure, compare products and see what to check before you choose.'
									: q.hint}
						</p>
					{/if}{#if first && !paper && !quick}<h2>{q.title}</h2>{/if}
					<div class="options" class:compact={q.options.length > 3}>
						{#each q.options as option, i (option[0])}
							{@const id = option[0]!}
							{@const topic = subcategories ? collectionFor(id) : undefined}
							<button
								class="answer"
								class:land={id === 'green'}
								aria-pressed={quick ? undefined : s[q.key] === id}
								class:pointed={hovering === id}
								onpointermove={(e) => showOption(e, id)}
								onpointerleave={() => (hovering = undefined)}
								onpointercancel={() => (hovering = undefined)}
								onfocus={(e) => {
									if (e.currentTarget.matches(':focus-visible')) {
										previewOption(id);
										hovering = undefined;
										focused = id;
									}
								}}
								onblur={() => (focused = undefined)}
								onclick={() => choose(q!.key, id)}
							>
								{#if paper || q.key !== 'priority'}
									<span class="index" aria-hidden="true">0{i + 1}</span>
								{:else}
									<svg
										viewBox="0 0 32 32"
										aria-hidden="true"
										fill="none"
										stroke="currentColor"
										stroke-width="1.8"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										{#if id === 'blue'}
											{#each [9, 16, 23] as y}<path d="M2 {y} q4 -4 9 0 t9 0 t10 0" />{/each}
										{:else}
											<path d="M7 25 C-1 5 19 9 27 3 Q30 30 7 25 M4 29 L21 12 M14 19 l0 -6 M12 21 l8 0" />
										{/if}
									</svg>
								{/if}
								{#if topic}
									{@const count = candidates(store.metadataProducts, topic).length}
									<span>{option[1]}<span class="description">{topic.description}</span></span>
									<span class="quantity">{count} <span>{count === 1 ? 'dataset' : 'datasets'}</span></span>
								{:else if quick}
									<span class="theme">{chair.priorities[id]?.label}<span class="description">{option[1]}</span></span>
								{:else}
									<span>
										{option[1]}{#if q.key === 'priority'}<small>{chair.priorities[id]?.label}</small>{/if}
									</span>
								{/if}
								<span class="arrow" aria-hidden="true">→</span>
							</button>
						{/each}
					</div>
					{#if quick && first && !subcategories && q.key === 'priority'}
						<a class="true-future-entry" href={store.href('/true-future')}>
							<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
								<path d="M16 8Q10 4 2 6V25Q10 23 16 27Q22 23 30 25V6Q22 4 16 8V27" />
							</svg>
							<span><strong>True Future</strong> <small>Students and teachers</small>
								<span class="description">Read satellite images and investigate a changing coast</span>
							</span>
							<span class="arrow" aria-hidden="true">→</span>
						</a>
					{/if}
				{:else}
					{#if gap}
						<p class="intro">
							Explore the products in the catalogue. This pilot has no verified match for {s.topic === 'ocean'
								? 'ship traffic or sea level'
								: topics[s.topic!]?.[0].toLowerCase()}, so all measurement families are included.
						</p>
					{:else}
						<p class="intro">{current?.check}</p>
					{/if}
					<div class="plan">
						<strong>{preview.counts.total} {preview.counts.total === 1 ? 'product' : 'products'} {gap ? 'to explore' : 'in the proposed filter'}</strong>
						{#if preview.mode === 'requirements'}
							<p aria-live="polite">
								{preview.counts.meetRequired} meet requirements · {preview.counts.needsEvidence} need evidence · {preview.counts.outsideRequired} outside
							</p>
						{/if}
						{#if store.explorer.family !== plan.next.family}<p>{store.explorer.family} → {plan.next.family}</p>{:else if !gap}<p>
								{plan.next.family}
							</p>{/if}
						{#if gap}<p>Compare specifications, check data access and shortlist products for further review.</p>
						{:else if s.subject === 'aquatic'}<p>
								Only water-specific measurements qualify. If none match, you can still browse the other products separately.
							</p>
						{:else if signal(s) === 'pair'}<p>
								Optical reflectance shows vegetation and water in clear skies. Radar backscatter adds information on inundation through cloud.
							</p>{/if}
						{#each Object.keys(plan.next.criteria) as key}
							{@const k = key as CriterionName}
							{@const before = store.explorer.criteria[k]}
							{@const after = plan.next.criteria[k]!}
							<p>
								{store.draftLimits[k]
									? before
										? describeCriterion(k, before) + ' → Your edit'
										: 'Your edit'
									: before
										? before.mode === after.mode && before.value === after.value
											? 'Kept'
											: describeCriterion(k, before) + ' →'
										: after.mode === 'preferred'
											? 'Suggested preference'
											: 'Your requirement'} · {describeCriterion(k, after)}
							</p>
						{/each}
						{#if !gap}<p>Kept · {plan.retained.join(' / ')}. Notes and profiles stay in this tab.</p>{:else}<p>
								Your other filters, shortlist and notes stay in place.
							</p>{/if}
						{#if store.explorer.purpose}<p>
								Applying replaces the current guidance. Your existing technical limits are shown above. Undo is available in results.
							</p>{/if}
						{#if store.activeProfile}<p>The applied profile marker will clear.</p>{/if}
						{#if method === 'measure' && ((s.limit === 'strict' && store.explorer.criteria.spatial_resolution_m?.mode === 'required') || (s.limit === 'rapid' && store.explorer.criteria.revisit_days?.mode === 'required'))}
							<p>A confirmed requirement takes precedence. Edit it in the results to change the limit.</p>
						{/if}
						{#if s.limit === 'prefer' && store.explorer.criteria.spatial_resolution_m}<p>
								Your current spatial limit takes precedence over the suggested 30 m.
							</p>{/if}
					</div>
					<StudyLimits criteria={plan.next.criteria} />
					<button class="go" onclick={apply}>{gap ? 'View catalogue products' : 'Find candidate products'} <span aria-hidden="true">→</span></button>
				{/if}
				{#if !quick}<div class="extra">
						<button onclick={() => store.begin('v2')}>All themes ↗</button>
						<details>
							<summary>True Future · Learn</summary>
							<p>
								Optical sensors measure reflected sunlight. Radar measures the signal scattered back to the satellite. Smooth open water often looks dark
								in radar, but wind or trees can change the return. {current?.example ?? cases.mangrove.example}
							</p>
						</details>
						<details>
							<summary>Technical detail</summary>
							<p>
								Reported pixel spacing cannot establish the smallest detectable feature. Nominal revisit is an opportunity to observe. Check valid dates,
								masks, processing level and uncertainty separately.
							</p>
						</details>
					</div>{/if}
			</div>
			{#if paper}
				<aside>
					{@render satellite()}
					{#if gap}
						<div class="eyeline">Catalogue guide</div>
						<h2>What to check</h2>
						<p>Open Details to check which measurement a product provides, where it covers and how often the satellite can observe.</p>
					{:else}
						<div class="eyeline">Worked example</div>
						<h2>{current?.name ?? 'Coastal mangrove change'}</h2>
						<p>{current?.example ?? cases.mangrove.example}</p>
						{#if first}<button
								class="sample"
								onclick={() => {
									if (quick) {
										void navigate('coasts', 'mangroves');
										return;
									}
									undo = s;
									store.saveStudy({
										...s,
										subject: 'mangrove',
										...(method === 'env' ? { priority: 'blue', topic: 'coasts' } : method === 'task' ? { task: 'monitor' } : {})
									});
									void focus();
								}}
							>
								Try this example →
							</button>{/if}{/if}
				</aside>
			{/if}
		</div>
		<div class="credit">
			<details>
				<summary>Illustrative guidance · unreviewed pilot {chair.version}</summary>
				<p>
					Proposed examples without CEOS endorsement. The Committee on Earth Observation Satellites (CEOS) coordinates satellite observations. Analysis
					Ready Data (ARD) products still need application checks.
				</p>
				{#each Object.entries(sources) as [title, url]}<a href={url} target="_blank" rel="noreferrer">{title} ↗</a>{/each}
			</details>
			{#if failed}<span>Image unavailable</span>{:else}
				<a
					class="attribution"
					aria-label={photo.place + ', ' + photo.sensor + ', ' + photo.year + ' ' + photo.note + '. NASA Earth Observatory. ' + photo.credit}
					href={'https://science.nasa.gov/earth/earth-observatory/' + photo.source + '/'}
					target="_blank"
					rel="noreferrer"
					title={'NASA Earth Observatory · ' + photo.credit}
				>
					<span>{photo.place} · {photo.sensor} · {photo.year}{photo.note ? ' · ' + photo.note : ''}</span>
					<span>NASA Earth Observatory ↗</span>
				</a>
			{/if}
		</div>
	</div>
</section>

<style>
	.opening {
		position: relative;
		isolation: isolate;
		background: #041d2c;
		color: #fff;
		overflow: clip;
		--rule: #ffffff52;
		--tone: #8beded;
		--soft: #e0eff3;
		--surface: #082333;
		--ink: #f5faff;
		--contrast: #031925;
		--tint: #86deeb24;
		--invalid: #ffbab0;
	}
	.opening:not(.paper) .scene,
	.opening:not(.paper)::before {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: -2;
	}
	.scene {
		position: relative;
		overflow: hidden;
		background: #041d2c;
	}
	.scene img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 58% center;
	}
	.entering {
		animation: reveal 360ms ease-out;
	}
	@keyframes reveal {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	.attribution {
		display: grid;
		text-align: right;
		gap: 2px;
		text-decoration: none;
	}
	.attribution:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.opening:not(.paper) .attribution {
		text-shadow: 0 1px 4px #001423;
	}

	.opening:not(.paper)::before {
		content: '';
		z-index: -1;
		background:
			linear-gradient(90deg, #021625eb 0%, #021827d1 36%, #03162994 50%, transparent 71%),
			linear-gradient(0deg, #021524e6, transparent 21%, transparent 78%, #00152859);
	}
	.opening.review:not(.paper)::before {
		background: linear-gradient(90deg, #031827ee 10%, #031827d1 48%, transparent 85%), linear-gradient(0deg, #021524e6, transparent 18%);
	}
	.wrap {
		min-height: calc(100svh - 56px);
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding-block: clamp(16px, 3vh, 36px) 16px;
		gap: 28px;
	}
	.toolbar,
	.credit,
	.trail,
	.extra {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 20px;
	}
	.toolbar,
	.credit {
		justify-content: space-between;
	}
	button,
	a,
	summary {
		color: inherit;
		cursor: pointer;
	}
	button {
		background: none;
		padding: 0;
		border: 0;
		min-height: 44px;
		font: inherit;
	}
	.browse,
	.go {
		border-radius: 40px;
		display: inline-flex;
		align-items: center;
		gap: 16px;
		padding: 0 20px;
		background: #fff;
		color: #092638;
		font-weight: 600;
		font-size: 15px;
		box-shadow: 0 2px 10px #001e3226;
	}
	.browse span,
	.go span {
		font-size: 20px;
	}
	.go {
		background: var(--tone);
		color: #041a2a;
		min-height: 52px;
	}
	.browse:hover,
	.go:hover {
		box-shadow: 0 0 0 3px #54c9b9;
	}
	.copy {
		width: min(51%, 610px);
	}
	h1,
	h2,
	p {
		margin: 0;
		color: inherit;
	}
	h1 {
		font-size: clamp(38px, 3.7vw, 58px);
		line-height: 1.05;
		letter-spacing: -0.045em;
		text-wrap: balance;
		font-weight: 600;
	}
	h1.hero {
		font-size: clamp(54px, 5.1vw, 78px);
		line-height: 1.01;
		text-wrap: initial;
	}
	h1:focus {
		outline: none;
	}
	em {
		display: inline-block;
		font-style: normal;
		color: #97f3dc;
	}
	.intro {
		font-size: clamp(16px, 1.36vw, 20px);
		line-height: 1.45;
		color: var(--soft);
		max-width: 490px;
		margin: 20px 0 26px;
		text-wrap: pretty;
	}
	h2 {
		font-size: 19px;
		letter-spacing: -0.015em;
		line-height: 1.3;
		margin-bottom: 14px;
	}
	.options {
		max-width: 510px;
		border-top: 1px solid var(--rule);
	}
	.answer {
		display: flex;
		gap: 18px;
		align-items: center;
		width: 100%;
		min-height: 78px;
		border-bottom: 1px solid var(--rule);
		text-align: left;
		font-size: clamp(17px, 1.38vw, 21px);
		font-weight: 600;
		line-height: 1.25;
		padding: 12px 6px;
		transition: background 0.2s;
	}
	.compact .answer {
		min-height: 55px;
		padding-block: 9px;
	}
	.arrow {
		font-weight: 400;
		font-size: 25px;
		margin-left: auto;
		transition: transform 0.2s;
	}
	.answer.pointed,
	.answer[aria-pressed='true'] {
		background: #deffff1a;
	}
	.answer.pointed .arrow {
		transform: translateX(4px);
	}
	.answer svg {
		width: 32px;
		flex-shrink: 0;
		color: var(--tone);
	}
	.land {
		--tone: #b5f696;
	}
	small,
	.index,
	.eyeline {
		display: block;
		font: 700 12px/1.35 var(--font-mono);
		letter-spacing: 0.07em;
		text-transform: uppercase;
		color: var(--tone);
	}
	small {
		margin-top: 4px;
	}
	.extra {
		margin-top: 12px;
		font-size: 14px;
		max-width: 550px;
	}
	.extra button,
	.extra summary,
	.trail button,
	.sample {
		text-decoration: underline;
		text-decoration-color: var(--rule);
		text-underline-offset: 5px;
	}
	summary {
		padding: 12px 0;
	}
	.extra button:hover,
	summary:hover,
	.trail button:hover,
	.trail .active {
		color: var(--tone);
	}
	.trail {
		font-size: 14px;
		margin-bottom: 18px;
	}
	.trail button {
		color: var(--soft);
		text-align: left;
	}
	.credit {
		font: 12px/1.55 var(--font-mono);
		color: var(--soft);
	}
	details {
		max-width: 540px;
	}
	details a {
		display: block;
		padding: 8px 0;
	}
	.plan {
		display: grid;
		gap: 8px;
		padding: 18px 0;
		border-top: 1px solid var(--rule);
		margin-bottom: 12px;
		font-size: 15px;
	}
	.kept {
		font-size: 14px;
		margin-bottom: 12px;
	}
	.paper {
		background: var(--canvas);
		color: var(--text);
		--rule: var(--line-strong);
		--soft: var(--text-secondary);
		--tone: var(--accent-text);
		--surface: var(--panel);
		--ink: var(--text);
		--contrast: var(--on-accent);
		--tint: var(--accent-soft);
		--invalid: var(--danger-fg);
	}
	.paper .composition {
		display: flex;
		gap: 9%;
		align-items: center;
	}
	.paper h1 {
		font-size: clamp(46px, 4.7vw, 74px);
	}
	.paper .go,
	.paper .browse {
		background: var(--accent);
		color: var(--on-accent);
	}
	.paper .answer.pointed,
	.paper .answer[aria-pressed='true'] {
		background: var(--accent-soft);
	}
	.paper .land {
		--tone: var(--accent-text);
		--surface: var(--panel);
		--ink: var(--text);
		--contrast: var(--on-accent);
		--tint: var(--accent-soft);
		--invalid: var(--danger-fg);
	}
	.paper .options {
		max-width: none;
	}
	.eyeline {
		margin-bottom: 18px;
	}
	aside {
		max-width: 400px;
		width: 38%;
		font-size: 17px;
		line-height: 1.5;
	}
	aside h2 {
		font-size: 26px;
	}
	aside .scene {
		width: 100%;
		aspect-ratio: 1.32;
		margin-bottom: 22px;
		border-radius: 4px;
	}
	.sample {
		color: var(--accent-text);
		font-weight: 600;
	}
	/* Scale the composition as a unit on large monitors. Height caps growth on short windows. */
	@media (min-width: 1500px) and (min-height: 850px) {
		.wrap {
			font-size: clamp(16px, min(1.04vw, 1.76svh), 21px);
			padding-block: 1.85em 1.15em;
		}
		.copy {
			width: min(52%, 39em);
		}
		h1 {
			font-size: 3.6em;
		}
		h1.hero {
			font-size: 4.8em;
		}
		.paper h1 {
			font-size: 4.5em;
		}
		h2 {
			font-size: 1.17em;
			margin-bottom: 0.8em;
		}
		.intro {
			font-size: 1.2em;
			max-width: 26em;
			margin: 1em 0 1.35em;
		}
		.options {
			max-width: 33em;
		}
		.answer {
			font-size: 1.3em;
			min-height: 3.8em;
			padding: 0.55em 0.3em;
			gap: 0.9em;
		}
		.compact .answer {
			min-height: 2.8em;
		}
		.answer svg {
			width: 1.6em;
		}
		.arrow {
			font-size: 1.2em;
		}
		small,
		.index {
			font-size: 0.57em;
		}
		.trail,
		.extra {
			font-size: 0.875em;
			gap: 6px 1.4em;
		}
		.extra {
			max-width: 40em;
			margin-top: 1em;
		}
		.trail {
			margin-bottom: 1.25em;
		}
		.go,
		.browse {
			font-size: clamp(15px, 0.9em, 18px);
			min-height: 2.95em;
			padding-inline: 1.4em;
		}
		.credit {
			font-size: clamp(12px, 0.72em, 14px);
		}
		.plan,
		.kept {
			font-size: clamp(15px, 0.93em, 18px);
		}
		aside {
			font-size: 1.06em;
			max-width: 25em;
		}
		aside h2 {
			font-size: 1.5em;
		}
	}
	/* Four- and five-choice openings need a little more vertical room. */
	@media (min-width: 1001px) and (max-height: 1100px) {
		.wrap:has(.compact) {
			gap: 12px;
		}
		.copy:has(.compact) .intro {
			margin-block: 14px 18px;
		}
		.compact .answer {
			min-height: clamp(44px, 5.8svh, 62px);
			padding-block: 6px;
		}
		.compact + .extra {
			margin-top: 4px;
		}
	}
	@media (min-width: 1001px) and (max-height: 950px) {
		.wrap {
			padding-block: 16px 8px;
		}
		.copy:has(.compact) h1.hero {
			font-size: clamp(46px, 7.5svh, 70px);
		}
	}
	@media (max-height: 820px) and (min-width: 901px) {
		.wrap {
			gap: 14px;
			padding-block: 14px 6px;
		}
		h1.hero {
			font-size: clamp(48px, 4.45vw, 64px);
		}
		.intro {
			margin: 14px 0 20px;
		}
		.answer {
			min-height: 64px;
			padding-block: 8px;
		}
		.extra {
			margin-top: 4px;
		}
	}
	@media (min-width: 768px) and (max-width: 1000px) {
		.wrap {
			min-height: calc(100svh - 89px);
		}
		em {
			display: block;
		}
	}
	@media (max-width: 1000px) {
		.copy {
			width: 64%;
		}
		.opening:not(.paper)::before {
			background: linear-gradient(90deg, #001623ed, #001627bc 63%, #00162744), linear-gradient(0deg, #021524cc, transparent 18%);
		}
		.paper .composition {
			gap: 5%;
		}
	}
	@media (max-width: 760px) {
		.wrap {
			gap: 24px;
			min-height: calc(100svh - 96px);
			padding-block: 14px;
		}
		.opening:not(.paper)::before {
			background: linear-gradient(180deg, #001423c4, #001522a1 13%, #001522ac 70%, #001522ed);
		}
		.opening.review:not(.paper)::before {
			background: linear-gradient(180deg, #001423c4, #001522a8 13%, #001522c4 75%, #001522ed);
		}
		.review .trail {
			gap: 0 12px;
			font-size: 13px;
			margin-bottom: 6px;
		}
		.review .intro {
			margin-block: 10px;
		}
		.review .plan {
			margin: 0;
			font-size: 14px;
			gap: 5px;
			padding-block: 12px;
		}
		.review .go {
			width: 100%;
			justify-content: center;
		}
		.attribution {
			text-align: left;
		}
		.scene img {
			object-position: 65% center;
		}
		.copy {
			text-shadow: 0 1px 6px #03162d80;
		}
		.paper .copy {
			text-shadow: none;
		}
		.toolbar {
			gap: 8px;
			align-items: start;
		}
		.toolbar :global(.ways) {
			min-width: 0;
			flex: 1;
		}
		.toolbar :global(button.small) {
			order: 3;
		}
		.browse {
			font-size: 13px;
			padding-inline: 12px;
			gap: 6px;
		}
		@media (max-width: 365px) {
			.browse span {
				display: none;
			}
			.browse {
				padding-inline: 9px;
			}
		}
		em {
			display: block;
		}
		.copy,
		aside {
			width: 100%;
			max-width: none;
		}
		h1,
		h1.hero,
		.paper h1 {
			font-size: clamp(36px, 9.9vw, 54px);
		}
		.intro {
			margin: 14px 0 22px;
			font-size: 16px;
		}
		.answer {
			min-height: 70px;
			gap: 12px;
			font-size: 17px;
		}
		.answer svg {
			width: 26px;
		}
		.extra {
			gap: 0 12px;
			font-size: 13px;
			margin-top: 6px;
		}
		h2 {
			font-size: 17px;
		}
		.paper .composition {
			display: block;
		}
		aside {
			margin-top: 20px;
		}
		aside .scene {
			aspect-ratio: 2.5;
		}
		.credit {
			font-size: 11px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.entering {
			animation: none;
		}
		.arrow,
		.answer {
			transition: none;
		}
		.answer.pointed .arrow {
			transform: none;
		}
	}
	.quick .theme {
		color: var(--tone);
		font-size: 1.33em;
		letter-spacing: -0.025em;
	}
	.true-future-entry {
		display: flex;
		align-items: center;
		gap: 18px;
		margin-top: 1.1em;
		max-width: 510px;
		padding: 0.7em 6px;
		border: 1px solid #ffda88;
		border-radius: var(--radius-panel);
		background: #0a2738cc;
		color: #ffda88;
		--soft: #f5faff;
		text-decoration: none;
		font-size: clamp(17px, 1.38vw, 21px);
		line-height: 1.25;
	}
	.true-future-entry:hover { background: #193d4d; }
	.true-future-entry:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
	.true-future-entry svg { flex: none; width: 32px; }
	.true-future-entry strong { font-size: 1.33em; letter-spacing: -0.025em; }
	.true-future-entry small {
		display: inline-block;
		vertical-align: middle;
		color: inherit;
		margin: 0 0 0.3em 0.5em;
		padding-left: 0.8em;
		border-left: 1px solid #ffda8888;
		font-size: 11px;
	}
	.paper .true-future-entry { max-width: none; background: #0a2738; }
	@media (min-width: 1500px) and (min-height: 850px) {
		.true-future-entry { font-size: 1.3em; max-width: calc(33em / 1.3); }
		.true-future-entry svg { width: 1.6em; }
	}
	@media (max-width: 760px) {
		.true-future-entry { gap: 12px; margin-top: 12px; }
		.true-future-entry svg { width: 26px; }
		.true-future-entry small { display: block; margin: 4px 0; padding: 0; border: 0; }
	}
	.quick .description {
		display: block;
		color: var(--soft);
		font-size: clamp(15px, 1.04vw, 20px);
		font-weight: 400;
		line-height: 1.35;
		letter-spacing: 0;
		margin-top: 3px;
	}
	.quick .answer {
		padding-block: 0.75em;
	}
	.quick .back {
		min-height: 44px;
		padding: 0 10px 0 0;
		font-weight: 600;
	}
	.back:hover {
		text-decoration: underline;
		text-underline-offset: 5px;
	}
	.subcategories .eyeline {
		font-size: 0.96em;
		margin-bottom: 0.7em;
	}
	.subcategories .options {
		margin-top: 1.6em;
		max-width: 100%;
	}
	.subcategories .answer {
		padding-block: clamp(9px, 1.5svh, 19px);
	}
	.subcategories .index {
		font-size: 0.67em;
	}
	.subcategories .quantity {
		margin-left: auto;
		font-size: clamp(13px, 1vw, 17px);
		white-space: nowrap;
		font-weight: 400;
		color: var(--soft);
	}
	.subcategories .arrow {
		margin-left: 0;
		color: var(--tone);
	}
	.subcategories:has(.eyeline.land):not(.paper) {
		--tone: #b5f696;
	}
	.quick .answer:focus-visible {
		outline: 2px solid var(--tone);
		outline-offset: 2px;
	}
	@media (min-width: 761px) and (max-height: 820px) {
		.subcategories h1 {
			font-size: clamp(36px, 5.6svh, 46px);
		}
		.subcategories .answer {
			padding-block: 8px;
		}
		.subcategories .options {
			margin-top: 1em;
		}
	}
	@media (max-width: 990px) {
		.subcategories .index {
			display: none;
		}
		.subcategories .answer {
			gap: 10px;
			padding-inline: 2px;
		}
		.subcategories .description {
			font-size: 14px;
		}
		.subcategories .quantity {
			text-align: right;
			font-size: 15px;
		}
		.subcategories .quantity span {
			display: block;
			font-size: 12px;
		}
	}
	@media (max-width: 760px) {
		.subcategories .wrap {
			gap: 16px;
		}
		.quick .theme .description {
			font-size: 14px;
		}
		.subcategories .options {
			margin-top: 16px;
		}
		.subcategories .answer {
			padding-block: 10px;
		}
		.subcategories .arrow {
			font-size: 20px;
		}
		.subcategories .eyeline {
			font-size: 14px;
		}
	}
</style>
