<script lang="ts">
	import { hubs, screens, trailOf, trails, type Screen, type Step } from './journey';
	import { lesson } from './links';
	import { workbook } from './work.svelte';
	/** `split` is for a screen whose right half is dark. */
	let { step, discover, split = false }: { step: Step; discover: string; split?: boolean } = $props();
	const book = workbook();
	const example: Step[] = ['compare', 'count'];
	const posterFrom = { circles: ['count', 'Find out'], forest: ['explain', 'Explain'], own: ['find-out', 'Find out'] } as const;
	let poster = $derived(book.choices.posterOf ?? (book.answers.asked ? 'own' : 'circles'));
	let screen: Screen = $derived(screens[step]);
	let hub = $derived<Step | undefined>(step === 'pictures' ? 'start' : step === 'examples' ? 'ask' : step in hubs ? step : undefined);
	// The finished example, and any poster but the student's own, borrow the four steps without linking back through them.
	let borrowed = $derived(example.includes(step) || (step === 'share' && poster !== 'own'));
	let trail = $derived<readonly Step[] | undefined>(hub ? undefined : example.includes(step) ? trails.question : trailOf(step));
	let at = $derived(example.includes(step) ? 2 : (trail?.indexOf(step) ?? -1));
	let back = $derived<readonly [Step, string]>(step === 'share' ? posterFrom[poster] : (screen.back ?? ['pictures', 'All pictures']));
	let open = $state(false);
	let here = $derived(trail ? screens[trail[at]!].name : hub ? hubs[hub as keyof typeof hubs] : 'True Future');
	const voted = $derived(Boolean(book.choices.picks.haze));
</script>

<div class="frame bar" class:split>
	{#if hub}
		<a class="back" href={discover}>← Discover</a>
	{:else}
		<a class="back" href={lesson(back[0])}>← {back[1]}</a>
	{/if}
	<nav aria-label={trail ? 'Steps in this story' : 'True Future'}>
		<button type="button" aria-expanded={open} onclick={() => (open = !open)}>{here}<span aria-hidden="true">▾</span></button>
		<ol class:open>
			{#if trail}
				{#each trail as name, i (name)}
					{@const done = i < at && (name !== 'trust' || voted)}
					<li>
						{#if borrowed && i < at}
							<span class="step"><span aria-hidden="true">✓</span>{screens[name].name}</span>
						{:else}
							<a href={lesson(name)} aria-current={i === at ? 'step' : undefined}>
								<span aria-hidden="true">{done ? '✓' : i + 1 + '.'}</span>{screens[name].name}
							</a>
						{/if}
					</li>
				{/each}
			{:else}
				{#each Object.entries(hubs) as [name, label] (name)}
					<li><a href={lesson(name as Step)} aria-current={name === hub ? (name === step ? 'page' : 'true') : undefined}>{label}</a></li>
				{/each}
			{/if}
		</ol>
	</nav>
</div>

<style>
	.bar { position: relative; z-index: 4; display: flex; align-items: center; justify-content: space-between; gap: 8px 28px; min-height: 72px; font-size: clamp(1rem, 1.19vw, 1.3rem); }
	ol { display: flex; gap: clamp(14px, 2.1vw, 40px); margin: 0; padding: 0; list-style: none; }
	a, .step { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; color: inherit; font-weight: 600; text-decoration: none; white-space: nowrap; }
	li > a, li > .step { opacity: 0.88; border-bottom: 4px solid transparent; min-height: 72px; }
	a:hover { opacity: 1; text-decoration: underline; text-underline-offset: 5px; }
	[aria-current] { color: var(--link); opacity: 1; border-color: currentColor; font-size: 1.13em; letter-spacing: -0.02em; }
	[aria-current]:hover { text-decoration: none; }
	button { display: none; }
	@media (min-width: 901px) {
		.split nav { --link: var(--gold); color: #fff; }
	}
	@media (max-height: 720px) {
		.bar, li > a, li > .step { min-height: 56px; }
	}
	/* A phone shows where you are. Tap it for the rest. */
	@media (max-width: 760px) {
		.bar { min-height: 56px; }
		nav { position: relative; }
		button { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; padding: 0; border: 0; background: none; color: var(--link); font-weight: 600; font-size: 1.05rem; cursor: pointer; }
		ol { display: none; }
		ol.open { position: absolute; right: -6px; top: 100%; display: grid; gap: 0; min-width: 220px; padding: 6px 18px; border: 1px solid var(--rule); border-radius: 12px; background: var(--sheet, var(--panel)); box-shadow: 0 16px 40px #00000059; }
		li > a, li > .step, li > [aria-current] { width: 100%; min-height: 48px; border: 0; font-size: 1.05rem; opacity: 1; }
	}
</style>
