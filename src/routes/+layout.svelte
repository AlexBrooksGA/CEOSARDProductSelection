<script lang="ts">
	import '@fontsource/space-grotesk/400.css';
	import '@fontsource/space-grotesk/500.css';
	import '@fontsource/space-grotesk/600.css';
	import '@fontsource/space-mono/400.css';
	import '@fontsource/space-mono/700.css';
	import '../app.css';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { hasMeaningfulState } from '$lib/state/url';
	import { page } from '$app/state';
	import { entryStage } from '$lib/domain/collections';
	import Versions from '$lib/components/purpose/Versions.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import { AppStore, setAppStore } from '$lib/state/app.svelte';

	let { data, children } = $props();
	// One store per app instance (per browser tab, or per request during SSR) — never server-global.
	// The bundled layout data does not change during the life of the page.
	// svelte-ignore state_referenced_locally
	const store = setAppStore(new AppStore(data));

	afterNavigate(({ type }) => {
		if (type === 'popstate' || (type === 'link' && store.explorer.explore === 'themes')) {
			if (type === 'link') window.scrollTo(0, 0);
			store.switchReturn = null;
			store.journeyOpen = Boolean(store.explorer.guide) || entryStage(store.explorer.explore) || !hasMeaningfulState(store.parsed);
		}
	});
	onMount(() => {
		void store.hydrate().then(() => (document.body.dataset.hydrated = 'true'));
	});
	// Remember the latest explicit public state for same-session restoration.
	$effect(() => {
		void page.url.search;
		store.rememberQuery();
	});
</script>

<svelte:head>
	<title>CEOS-ARD Product Explorer</title>
</svelte:head>

<a class="skip-link" href="#main">Skip to main content</a>
<SiteHeader />
<main id="main" tabindex="-1">
	{#if store.sessionIssues.length}
		<div class="frame session-issues">
			{#each store.sessionIssues as issue (issue)}<p class="notice warn">{issue}</p>{/each}
		</div>
	{/if}
	{@render children()}
</main>
<footer class="site-footer">
	<div class="frame small secondary stack-tight">
		{#if page.route.id === '/' && import.meta.env.VITE_TRY_VERSIONS !== 'off'}<div><Versions /></div>{/if}
		<p>
			This explorer supports dataset discovery, shortlisting and comparison. A CEOS-ARD assessment describes conformance with a Product Family Specification; it does not certify
			suitability for a particular application or recommend one provider over another. Built-in profiles are illustrative starting points, not official CEOS requirements.
		</p>
		<p>
			Curated catalogue: {store.curated.length} records{store.catalogueSource === 'demo-fallback' ? ' (demonstration fallback data)' : ''}. Profiles, notes and drafts are kept only in this browser tab's session.
			The explorer does not download or validate imagery.
		</p>
		<p>
			Mission, instrument and satellite silhouette information marked <span class="mim-mark" aria-hidden="true">*</span> is from the CEOS MIM Database (database.eohandbook.com),
			<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>; satellite pictures carry their own credits on product pages.
		</p>
	</div>
</footer>
<div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">{store.announcement}</div>

<style>
	main:focus {
		outline: none;
	}
	@media (min-width: 1400px) {
		.site-footer .frame {
			grid-template-columns: 1.2fr 1fr 1.1fr;
			column-gap: clamp(32px, 3vw, 80px);
			row-gap: 1rem;
		}
		.site-footer .frame > div { grid-column: 1 / -1; }
	}
	.session-issues {
		padding-top: var(--space-2);
		display: grid;
		gap: 8px;
	}
	.site-footer {
		border-top: 1px solid var(--line);
		background: var(--nav);
		padding-block: var(--space-3);
	}
</style>
