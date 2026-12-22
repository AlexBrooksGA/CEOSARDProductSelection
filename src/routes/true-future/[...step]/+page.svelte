<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { screens, type Screen, type Step } from '$lib/true-future/journey';
	import { environment, landing, lesson } from '$lib/true-future/links';
	import { prepareSaving, saveFile } from '$lib/true-future/save';
	import { workbook } from '$lib/true-future/work.svelte';
	import type { WonderStep } from '$lib/true-future/stories';
	import Start from '$lib/true-future/Start.svelte';
	import Pictures from '$lib/true-future/Pictures.svelte';
	import Closer from '$lib/true-future/Closer.svelte';
	import Sprinkler from '$lib/true-future/Sprinkler.svelte';
	import Wonder from '$lib/true-future/Wonder.svelte';
	import Floes from '$lib/true-future/Floes.svelte';
	import Still from '$lib/true-future/Still.svelte';
	import Ask from '$lib/true-future/Ask.svelte';
	import Examples from '$lib/true-future/Examples.svelte';
	import Shape from '$lib/true-future/Shape.svelte';
	import FindOut from '$lib/true-future/FindOut.svelte';
	import Compare from '$lib/true-future/Compare.svelte';
	import Count from '$lib/true-future/Count.svelte';
	import Spot from '$lib/true-future/Spot.svelte';
	import Trust from '$lib/true-future/Trust.svelte';
	import Explain from '$lib/true-future/Explain.svelte';
	import Share from '$lib/true-future/Share.svelte';
	import Call from '$lib/true-future/Call.svelte';
	import Bergen from '$lib/true-future/Bergen.svelte';
	import Teachers from '$lib/true-future/Teachers.svelte';
	import Lesson from '$lib/true-future/Lesson.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let step: Step = $derived(data.step);
	let screen: Screen = $derived(screens[step]);
	const pages: Partial<Record<Step, typeof Start>> = {
		start: Start, pictures: Pictures, closer: Closer, sprinkler: Sprinkler, floes: Floes, 'ice-cover': Still, spot: Spot, trust: Trust, explain: Explain,
		ask: Ask, examples: Examples, shape: Shape, 'find-out': FindOut, compare: Compare, count: Count, share: Share, bergen: Bergen, teachers: Teachers
	};
	let Page = $derived(pages[step]);
	let fromDiscover = $state<string>();
	let discover = $derived(fromDiscover ?? environment());
	let clearing = $state(false);
	let message = $state('');
	const book = workbook();
	onMount(() => {
		book.restore();
		prepareSaving();
	});
	afterNavigate(({ from }) => {
		clearing = false;
		message = '';
		if (!from || from.route.id === '/') fromDiscover = landing(from?.url);
	});
	async function download() {
		const result = await saveFile('true-future-answers.txt', new Blob([book.text()], { type: 'text/plain;charset=utf-8' }));
		message = result === 'saved' ? 'Words saved.' : result === 'declined' ? 'Not saved.' : 'This page can’t save files here. Copy your words instead.';
	}
</script>

<svelte:head><title>{screen.title} · {screen.name} · True Future</title></svelte:head>

<div class="tf" data-step={step}>
	{#key step}
		{#if Page}
			<Page {discover} />
		{:else if step.startsWith('wonder')}
			<Wonder step={step as WonderStep} {discover} />
		{:else if step === 'ship' || step === 'cloud'}
			<Call {step} {discover} />
		{:else}
			<Lesson {step} {discover} />
		{/if}
	{/key}
	<div class="work">
		<div class="frame">
			<p role="status">
				{#if message}{message}
				{:else if book.temporary}Storage is unavailable. Save your words before refreshing or leaving.
				{:else if book.started}Your work stays in this tab. Save it before you close.
				{:else}True Future is a concept. It isn’t endorsed by CEOS or the Norwegian Space Agency.{/if}
			</p>
			{#if book.started}
				{#if clearing}
					<span>Clear all your True Future work?</span>
					<button type="button" onclick={() => { book.clear(); clearing = false; message = 'Work cleared.'; }}>Yes, clear it</button>
					<button type="button" onclick={() => (clearing = false)}>Keep it</button>
				{:else}
					<button type="button" onclick={download}>Save my words</button>
					<button type="button" onclick={() => (clearing = true)}>Clear my work</button>
				{/if}
			{/if}
			<a href={lesson('sources')}>Sources and credits</a>
		</div>
	</div>
</div>

<style>
	.work { border-top: 1px solid var(--rule); background: var(--paper); }
	.work .frame { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 22px; padding-block: 6px; font-size: 0.95rem; }
	.work p { margin-right: auto; }
	.work button, .work a { display: inline-flex; align-items: center; min-height: 44px; padding: 0; border: 0; background: none; color: var(--link); font: inherit; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
</style>
