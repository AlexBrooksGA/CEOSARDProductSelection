<script lang="ts">
	/** The shell for the shorter lessons. Each has one large next step. */
	import type { Snippet } from 'svelte';
	import { screens, type Screen, type Step } from './journey';
	import { lesson } from './links';
	import Bar from './Bar.svelte';
	import Careers from './Careers.svelte';
	import Further from './Further.svelte';
	import Observe from './Observe.svelte';
	let { step, discover }: { step: Step; discover: string } = $props();
	let screen: Screen = $derived(screens[step]);
	let full = $derived(step === 'fields' || step === 'ice');
	const observations: Step[] = ['satellite-basics', 'fields', 'pencil', 'irrigation', 'ice', 'floes', 'ice-cover'];
</script>

{#snippet heading()}
	<div class="heading">
		{#if screen.tag}<p class="tag">{screen.tag}</p>{/if}
		<h1>{screen.title}</h1>
	</div>
{/snippet}

<section class="stage lesson" class:night={full} class:paper={!full}>
	<Bar {step} {discover} />
	<div class="frame content">
		{#if step === 'resources' || step === 'sources'}
			<Further {step} {heading} />
		{:else if observations.includes(step)}
			<Observe {step} {heading} />
		{:else}
			<Careers {step} {heading} />
		{/if}
	</div>
	<div class="frame foot">
		<small>{screen.note ?? ''}</small>
		{#if screen.next}<a class="pill" href={lesson(screen.next[0])}>{screen.next[1]} →</a>{/if}
	</div>
</section>

<style>
	.lesson { display: grid; grid-template-rows: auto 1fr auto; }
	.content { display: flex; flex-direction: column; justify-content: center; gap: clamp(22px, 3svh, 44px); padding-block: 8px clamp(18px, 3svh, 36px); }
	.foot { position: relative; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; padding-block: 16px clamp(20px, 3.4svh, 36px); }
	small { color: var(--secondary); font-size: 0.95rem; }
	@media (max-width: 760px) {
		.foot .pill { width: 100%; }
	}
</style>
