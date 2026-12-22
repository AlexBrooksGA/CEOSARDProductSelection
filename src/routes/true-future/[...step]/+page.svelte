<script lang="ts">
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { sections, screens, type Screen, type Step } from '$lib/true-future/journey';
	import { environment, landing, lesson } from '$lib/true-future/links';
	import { workbook } from '$lib/true-future/work.svelte';
	import Icon from '$lib/true-future/Icon.svelte';
	import Start from '$lib/true-future/Start.svelte';
	import Observe from '$lib/true-future/Observe.svelte';
	import Change from '$lib/true-future/Change.svelte';
	import Careers from '$lib/true-future/Careers.svelte';
	import Further from '$lib/true-future/Further.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let step: Step = $derived(data.step);
	let screen: Screen = $derived(screens[step]);
	let full = $derived(step === 'fields' || step === 'ice');
	let fromDiscover = $state<string>();
	let discover = $derived(fromDiscover ?? environment());
	const book = workbook();
	onMount(() => book.restore());
	afterNavigate(({ from }) => {
		if (!from || from.route.id === '/') fromDiscover = landing(from?.url);
	});
</script>

<svelte:head><title>{screen.title} · {screen.tag.split(' / ')[0]} · True Future</title></svelte:head>

{#snippet heading()}
	<div class="heading">
		<div class="tag">
			{#if step === 'satellite-basics' || step === 'slope-site'}<Icon name="camera" />
			{:else if ['report', 'example', 'exit-ticket'].includes(step)}<Icon name="write" />
			{:else if screen.section === 'Start' || step === 'sources'}<Icon name="book" />
			{:else}<Icon name={screen.section === 'Go further' ? 'Careers' : screen.section} />{/if}
			{screen.tag}
		</div>
		<h1>{screen.title}</h1>
	</div>
{/snippet}

<div class="tf" data-step={step}>
	<div class="bookbar night">
		<div class="frame">
			<a class="brand" href={lesson('start')}><Icon name="book" /> True Future</a>
			<nav aria-label="True Future">
				{#each Object.entries(sections) as [name, target], i}
					<a href={lesson(target)} aria-current={name === screen.section ? 'location' : undefined}>
						{#if i > 0 && i < 5}<span aria-hidden="true">{i}</span>{:else if i === 5}<Icon name="Careers" />{/if}
						{name}
					</a>
				{/each}
			</nav>
			<div class="local">
				<a href={discover}>Discover</a>
				<a href={lesson('sources')}>Sources</a>
			</div>
		</div>
	</div>

	{#key step}
		{#if step === 'start'}
			<Start {discover} />
		{:else}
			<div class="sheet" class:night={full}>
				<div class="frame lesson-page">
					<div class="content">
						{#if step === 'teachers' || screen.section === 'Go further'}
							<Further {step} {heading} />
						{:else if screen.section === 'Change'}
							<Change {step} {heading} />
						{:else if screen.section === 'Careers'}
							<Careers {step} {heading} />
						{:else}
							<Observe {step} {heading} />
						{/if}
					</div>
					<nav class="pager" aria-label="Activity navigation">
						{#if screen.back}
							<a href={lesson(screen.back[0])}>Back to {screen.back[1]}</a>
						{/if}
						{#if screen.note}<small>{screen.note}</small>{/if}
						{#if screen.progress}
							<div class="progress">
								<span class="visually-hidden">Step</span> {screen.progress[0]} / {screen.progress[1]}
								{#each Array(screen.progress[1]) as _, i}
									<i class:done={i < screen.progress[0]}></i>
								{/each}
							</div>
						{/if}
						<div class="actions">
							{#if step === 'example'}
								<a href={lesson('exit-ticket')}>Go to exit ticket</a>
							{:else if ['shoreline', 'field-check', 'slope-graph'].includes(step)}
								<a href={lesson('careers')}>Choose another job</a>
							{/if}
							{#if screen.next}
								<a class:pill={step !== 'careers'} href={lesson(screen.next[0])}>{screen.next[1]}</a>
							{/if}
						</div>
					</nav>
				</div>
			</div>
		{/if}
	{/key}
	<div class="frame work">
		<p role="status">{book.temporary ? 'Storage unavailable. Download before refreshing or leaving.' : 'Answers stay in this tab. Download a copy before closing it.'}</p>
		<button onclick={() => book.download()}>Download answers</button>
		<button onclick={() => book.clear()}>Clear answers</button>
	</div>
</div>

<style>
	.bookbar { border-bottom: 1px solid #375160; }
	.bookbar .frame, .bookbar a, .bookbar nav, .local, .pager, .actions, .progress, .work {
		display: flex;
		align-items: center;
	}
	.bookbar .frame { gap: 3%; }
	.bookbar a { gap: 8px; color: #cedde2; min-height: 44px; font-weight: 400; }
	.bookbar .brand { font-weight: 600; color: var(--gold); font-size: 21px; }
	.local { gap: 18px; padding-left: 2%; border-left: 1px solid #375160; font-size: 14px; }
	.bookbar nav { flex: 1; justify-content: space-between; }
	.bookbar nav a { padding: 18px 2px 15px; border-bottom: 3px solid transparent; }
	.bookbar nav span {
		border: 1px solid #8ba2ac;
		display: grid;
		place-items: center;
		border-radius: 50%;
		width: 1.55em;
		height: 1.55em;
		font: 700 13px var(--font-mono);
	}
	.bookbar nav a[aria-current] { color: var(--gold); border-color: currentColor; font-weight: 600; }
	.bookbar nav a[aria-current] span { background: var(--gold); color: #061e2e; border-color: var(--gold); }
	.sheet { display: grid; grid-template-columns: minmax(0, 1fr); position: relative; isolation: isolate; }
	.lesson-page, .content { display: flex; flex-direction: column; }
	.lesson-page { min-height: clamp(580px, 100svh - 118px, max(720px, 72svh)); }
	.content { flex: 1; justify-content: center; padding-block: clamp(26px, 4vh, 44px); gap: clamp(22px, 2.5svh, 40px); }
	.pager, .work { flex-wrap: wrap; gap: 6px 20px; border-top: 1px solid var(--rule); padding-block: 13px; }
	.pager a, .work button { display: inline-flex; min-height: 44px; align-items: center; }
	.pager > a { color: inherit; }
	.pager small { border-left: 1px solid var(--rule); padding-left: 20px; color: var(--secondary); }
	.actions { gap: 16px 32px; flex-wrap: wrap; margin-left: auto; }
	.progress { gap: 6px; margin-inline: auto; font: 14px var(--font-mono); white-space: nowrap; }
	.progress i { width: 18px; height: 6px; background: currentColor; opacity: 0.22; border-radius: 5px; }
	.progress i:first-of-type { margin-left: 10px; }
	.progress .done { opacity: 1; background: var(--link); }
	@media (min-width: 1100px) {
		.pager:has(.progress) { position: relative; }
		.progress { position: absolute; left: 50%; transform: translateX(-50%); }
		.pager:has(.actions a + a) .actions { gap: 18px; }
	}
	.work { color: var(--secondary); font-size: 0.875rem; padding-block: 6px; }
	.work p { margin-right: auto; }
	.work button { color: var(--link); background: none; border: 0; padding: 0; cursor: pointer; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
	@media (max-width: 1030px) {
		.bookbar .frame { flex-wrap: wrap; justify-content: space-between; }
		.bookbar nav { order: 3; flex: 0 0 100%; }
		.bookbar nav a { padding-block: 7px; }
		.local { border: 0; }
		.pager small { order: 4; width: 100%; border: 0; padding-left: 0; }
	}
	@media (max-width: 740px) {
		.bookbar nav { display: grid; grid-template-columns: repeat(3, 1fr); font-size: 14px; }
		.bookbar nav a { justify-content: center; gap: 4px; }
		.bookbar .brand { font-size: 16px; gap: 5px; }
		.local { gap: 10px; font-size: 13px; }
		.bookbar nav a:last-child :global(svg) { display: none; }
		.progress { margin-right: 0; font-size: 12px; gap: 3px; }
		.progress i { width: 11px; }
		.actions { width: 100%; justify-content: space-between; gap: 4px; }
		.actions a:last-child { margin-left: auto; }
		.work { padding-top: 14px; }
	}
</style>
