<script lang="ts">
	import { onMount } from 'svelte';
	import { base } from '$app/paths';
	import { page } from '$app/state';
	import { app } from '$lib/state/app.svelte';
	import { queryString } from '$lib/state/url';
	import GlossaryDialog from './GlossaryDialog.svelte';

	const store = app();
	let startHref = $derived(store.navigation('/', queryString({
		...store.explorer, way: 'env', explore: 'themes', application: undefined, guide: undefined,
		purpose: null, guidanceVersion: null, study: undefined
	})));
	let glossaryOpen = $state(false);
	let path = $derived(page.url.pathname.slice(import.meta.env.SSR ? 0 : base.length) || '/');
	let dark = $state(false);
	onMount(() => {
		// Light is the default whatever the device setting; dark only when chosen.
		dark = document.documentElement.dataset.theme === 'dark';
	});
	function toggleTheme() {
		dark = !dark;
		store.setTheme(dark ? 'dark' : 'light');
	}
</script>

<header class="site-header">
	<div class="frame header-inner">
		<a class="brand" href={startHref} title="Return to True Blue and True Green">
			<span class="brand-mark" aria-hidden="true"></span>
			<span>CEOS-ARD Product Explorer</span>
			<span class="prototype mono">Prototype</span>
		</a>
		<nav aria-label="Main">
			<ul>
				<li><a href={store.href('/')} aria-current={path === '/' || path.startsWith('/products') ? 'page' : undefined}>Discover</a></li>
				<li>
					<a href={store.href('/shortlist')} aria-current={path === '/shortlist' ? 'page' : undefined}>
						Shortlist &amp; compare <span class="count mono">({store.explorer.shortlist.length})</span>
					</a>
				</li>
			</ul>
		</nav>
		<div class="utilities">
			<button type="button" class="button small plain" onclick={() => (glossaryOpen = true)}>Glossary</button>
			<button type="button" class="button small" aria-pressed={dark} onclick={toggleTheme}>
				<span aria-hidden="true">◐</span><span class="theme-label">Dark theme</span>
			</button>
		</div>
	</div>
</header>
<GlossaryDialog bind:open={glossaryOpen} />

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: 20;
		background: var(--nav);
		border-bottom: 1px solid var(--line);
	}
	.header-inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px var(--space-3);
		min-height: var(--nav-height);
		padding-block: 6px;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		color: var(--text);
		font-weight: 600;
		text-decoration: none;
	}
	.brand-mark {
		width: 22px;
		height: 22px;
		border-radius: 50%;
		border: 2px solid var(--accent);
		box-shadow: inset -6px -3px 0 -2px var(--accent);
	}
	.prototype {
		padding: 1px 8px;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-pill);
		font-size: 10.5px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}
	nav ul {
		display: flex;
		gap: 4px 18px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	nav a {
		display: inline-flex;
		align-items: center;
		min-height: 40px;
		gap: 4px;
		color: var(--text-secondary);
		font-weight: 600;
		text-decoration: none;
		border-bottom: 2px solid transparent;
	}
	nav a:hover {
		color: var(--text);
	}
	nav a[aria-current='page'] {
		color: var(--accent-text);
		border-bottom-color: var(--accent);
	}
	.count {
		font-size: 0.85rem;
	}
	.utilities {
		display: flex;
		gap: 6px;
		margin-left: auto;
	}
	@media (max-width: 767px) {
		.site-header {
			position: relative;
		}
		.header-inner {
			justify-content: space-between;
			gap: 0;
		}
		.prototype {
			display: none;
		}
		.brand {
			font-size: 15px;
			min-height: 40px;
		}
		.theme-label {
			position: absolute;
			clip-path: inset(100%);
			width: 1px;
			height: 1px;
			overflow: hidden;
		}
		.utilities > :global(button:last-child) {
			position: absolute;
			top: -41px;
			right: 0;
			min-width: 44px;
			font-size: 18px;
		}
		nav {
			width: 100%;
			order: 2;
		}
		.utilities {
			position: absolute;
			right: 16px;
			top: 46px;
		}
		nav a {
			min-height: 44px;
		}
		nav a[href*='shortlist'] {
			font-size: 0;
			gap: 0;
		}
		nav a[href*='shortlist']::before {
			content: 'Shortlist';
			font-size: 13px;
			margin-right: 4px;
		}
		nav a[href*='shortlist'] .count {
			font-size: 12px;
		}
		@media (max-width: 365px) {
			nav ul {
				gap: 5px;
			}
			nav a {
				font-size: 12px;
			}
			.utilities {
				right: 6px;
			}
		}
		nav ul {
			gap: 10px;
			font-size: 13px;
		}
		.utilities > :global(button) {
			padding-inline: 5px;
			font-size: 12px;
			min-height: 44px;
		}
		.utilities {
			margin-left: 0;
			gap: 0;
		}
	}
</style>
