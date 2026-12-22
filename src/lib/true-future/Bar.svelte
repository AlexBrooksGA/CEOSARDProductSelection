<script lang="ts">
	import { hubs, screens, trailOf, type Screen, type Step } from './journey';
	import { lesson } from './links';
	import { workbook } from './work.svelte';
	let { step, discover }: { step: Step; discover: string } = $props();
	const jobs: Step[] = ['beach', 'shoreline', 'habitat', 'field-check'];
	let trail = $derived(trailOf(step));
	let at = $derived(trail?.indexOf(step) ?? -1);
	let screen: Screen = $derived(screens[step]);
	let back = $derived<readonly [Step, string]>(screen.back ?? (jobs.includes(step) ? ['careers', 'Careers'] : ['start', 'All cases']));
	const book = workbook();
	let voted = $derived(Boolean(book.choices.picks.haze));
</script>

<div class="frame bar">
	{#if trail || !(step in hubs)}
		<a class="back" href={lesson(back[0])}>← {back[1]}</a>
	{:else}
		<a class="back" href={discover}>← Discover</a>
	{/if}
	{#if trail}
		<nav aria-label="Steps in this case">
			<ol>
				{#each trail as name, i (name)}
					{@const done = i < at && (name !== 'trust' || voted)}
					<li>
						<a href={lesson(name)} aria-current={i === at ? 'step' : undefined}>
							<span aria-hidden="true">{done ? '✓' : i + 1 + '.'}</span>
							<span class="name">{screens[name].name}</span>
						</a>
					</li>
				{/each}
			</ol>
		</nav>
	{:else}
		<nav aria-label="True Future">
			<ol>
				{#each Object.entries(hubs) as [name, label] (name)}
					<li><a href={lesson(name as Step)} aria-current={name === step ? 'page' : undefined}>{label}</a></li>
				{/each}
			</ol>
		</nav>
	{/if}
</div>

<style>
	.bar { position: relative; z-index: 4; display: flex; align-items: center; justify-content: space-between; gap: 8px 28px; min-height: 68px; }
	ol { display: flex; gap: clamp(14px, 2vw, 34px); margin: 0; padding: 0; list-style: none; }
	a { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; color: inherit; font-weight: 600; text-decoration: none; white-space: nowrap; }
	li a { opacity: 0.86; border-bottom: 3px solid transparent; min-height: 68px; }
	a:hover { opacity: 1; text-decoration: underline; text-underline-offset: 5px; }
	[aria-current] { color: var(--link); opacity: 1; border-color: currentColor; font-size: 1.25rem; letter-spacing: -0.02em; }
	[aria-current]:hover { text-decoration: none; }
	@media (max-width: 760px) {
		.bar { flex-wrap: wrap; min-height: 52px; gap: 0 18px; }
		li a { min-height: 48px; }
		[aria-current] { font-size: 1.05rem; }
		li a:not([aria-current='step']) .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(100%); }
		nav[aria-label='True Future'] { order: 2; width: 100%; }
		nav[aria-label='True Future'] ol { justify-content: space-between; gap: 10px; font-size: clamp(0.8rem, 3.7vw, 0.95rem); }
		nav[aria-label='True Future'] [aria-current] { font-size: 1em; }
		.back { min-height: 44px; }
	}
</style>
