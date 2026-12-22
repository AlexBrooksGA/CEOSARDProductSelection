<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { readingProgress } from './detail';

	let { sections, resources }: {
		sections: { label: string; id: string; content: Snippet }[];
		resources: Snippet;
	} = $props();
	let root: HTMLDivElement;
	let nav: HTMLElement;
	let active = $state(0);
	let progress = $state(0);
	const symbols = [
		'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
		'M5 3h10l4 4v14H5zM8 13l3 3 5-6',
		'M6 12l6-6 6 6-6 6zM8 10 3 5l3-3 5 5m2 10 5 5 3-3-5-5M4 14a6 6 0 0 0 6 6M4 20l4-4',
		'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
		'M4 3v17h17M8 16v-4m5 4V6m5 10V9',
		'M9 15l6-6M11 6l2-2a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l2-2'
	];

	onMount(() => {
		const header = document.querySelector<HTMLElement>('.site-header');
		const blocks = [...root.querySelectorAll<HTMLElement>('[data-block]')];
		let strip = false;
		let frame = 0;
		let line = 0;
		function read() {
			frame = 0;
			const bottom = document.documentElement.scrollHeight - scrollY;
			const result = readingProgress(blocks.map(el => el.getBoundingClientRect().top), line + 1, bottom <= innerHeight + 1, bottom);
			progress = result.fraction;
			active = result.index;
			const link = nav.children[active] as HTMLElement;
			if (strip && link) {
				const delta = link.getBoundingClientRect().left - nav.getBoundingClientRect().left;
				if (delta < 0 || delta + link.offsetWidth > nav.clientWidth)
					nav.scrollLeft += delta - (nav.clientWidth - link.offsetWidth) / 2;
			}
		}
		function schedule() {
			if (!frame) frame = requestAnimationFrame(read);
		}
		function measure() {
			const top = header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
			strip = getComputedStyle(nav).display === 'flex';
			line = top + (strip ? nav.offsetHeight : 0) + 14;
			root.style.setProperty('--header-edge', top + 'px');
			root.style.setProperty('--reading-line', line + 'px');
			schedule();
		}
		const resize = new ResizeObserver(measure);
		for (const el of [header, nav, ...blocks]) if (el) resize.observe(el);
		measure();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', measure);
		root.addEventListener('load', schedule, true);
		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', measure);
			root.removeEventListener('load', schedule, true);
		};
	});
</script>

<div class="detail" bind:this={root}>
	<aside>
		<p class="eyebrow">On this page</p>
		<nav aria-label="Product sections" bind:this={nav}>
			{#each sections as item, i (item.id)}
				<a href="#{item.id}" aria-current={active === i ? 'location' : undefined}>
					<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d={symbols[i]} /></svg>
					{item.label}
					{#if active === i}<span aria-hidden="true"><i style:transform="scaleX({progress})"></i></span>{/if}
				</a>
			{/each}
		</nav>
		<div class="resources">{@render resources()}</div>
	</aside>
	<div class="content">
		{#each sections as item (item.id)}
			<div data-block={item.id}>{@render item.content()}</div>
		{/each}
	</div>
</div>

<style>
	.detail { display:grid; grid-template-columns: clamp(228px, 16cqi, 300px) minmax(0, 1fr); gap: clamp(28px, 2.3cqi, 54px); align-items:start; overflow-wrap:anywhere; }
	aside { position:sticky; top:calc(var(--header-edge) + 20px); max-height:calc(100dvh - var(--header-edge) - 30px); overflow:auto; }
	.eyebrow { margin:6px 12px 12px; }
	nav, .resources { display:grid; gap:3px; }
	.resources { margin-top:20px; padding:20px 10px; border-top:1px solid var(--line); gap:12px; font-size:.92rem; }
	nav a { display:flex; position:relative; align-items:center; gap:10px; padding:13px 10px; border-radius:7px; color:var(--text-secondary); text-decoration:none; font-weight:600; font-size:.94rem; }
	nav a:hover, nav a[aria-current] { background:var(--panel); color:var(--accent-text); }
	nav a:focus-visible { outline-offset:-3px; }
	nav span { position:absolute; inset:auto 9px 0; height:3px; background:var(--line); }
	nav i { display:block; height:100%; background:var(--accent); transform-origin:left; }
	.content { display:grid; min-width:0; gap:22px; }
	.content > div { min-width:0; display:grid; gap:14px; grid-template-columns:minmax(0,1fr); }
	.detail .content :global([id]) { scroll-margin-top:var(--reading-line); }
	@container record (max-width:968px) {
		.detail { grid-template-columns:minmax(0,1fr); gap:14px; }
		aside { top:var(--header-edge); z-index:10; background:var(--canvas); max-height:none; }
		.eyebrow, .resources { display:none; }
		nav { display:flex; overflow-x:auto; white-space:nowrap; scrollbar-width:thin; }
		nav a { flex:none; }
	}
</style>
