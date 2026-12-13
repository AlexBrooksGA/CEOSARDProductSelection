<script lang="ts">
	import { app } from '$lib/state/app.svelte';
	import { methods, type Way } from '$lib/domain/pilot';
	import Choice from './Choice.svelte';
	const store = app();
	let { integrated = false }: { integrated?: boolean } = $props();
	const short = { env: 'Environment', task: 'Task', measure: 'Measurement', v2: 'Original v2' };
	const hints = {
		env: 'Choose a landscape and a change to study.',
		task: 'Map, monitor, detect, measure or combine.',
		measure: 'Choose a variable, then set technical limits.',
		v2: 'Explore nine themes in three steps.'
	};
	const options = (Object.keys(methods) as Way[]).map((id) => ({ id, label: methods[id], hint: hints[id] }));
</script>

{#snippet trigger(open: boolean)}
	<span class="control" class:open>
		<svg class="compass" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
			<circle cx="20" cy="20" r="17.5" /><path d="M20 3v3M20 34v3M3 20h3M34 20h3M29 11l-6 12-12 6 6-12z" /><path
				d="M29 11l-6 12-6-6z"
				fill="currentColor"
			/>
		</svg>
		<span class="caption" aria-hidden="true">Ways to explore</span>
		<strong class="method">{methods[store.way]}</strong>
		<strong class="abbreviated">{short[store.way]}</strong>
		<svg
			class="chevron"
			viewBox="0 0 20 20"
			aria-hidden="true"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="m5 8 5 5 5-5" />
		</svg>
	</span>
{/snippet}

<div class="ways" class:integrated>
	<Choice
		label="Ways to explore"
		placeholder=""
		value={store.way}
		{options}
		{trigger}
		onchange={(id) => {
			if (!store.journeyOpen || id !== store.way) void store.begin(id as Way);
		}}
	>
		{#snippet icon(option)}
			<svg
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.6"
				stroke-linejoin="round"
				stroke-linecap="round"
				aria-hidden="true"
			>
				{#if option.id === 'env'}<circle cx="12" cy="12" r="9.4" /><ellipse cx="12" cy="12" rx="4" ry="9.4" /><path d="M3 12h18" />
				{:else if option.id === 'task'}<path d="M2 6l2 2 4-5M2 16l2 2 4-5M12 6h9M12 16h9" />
				{:else if option.id === 'measure'}<path d="M3 16L16 3l5 5L8 21zM7 12l2 2m1-5 3 3m0-6 2 2" />
				{:else}<path d="M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l3 2" />{/if}
			</svg>
		{/snippet}
	</Choice>
</div>
{#if store.journeyOpen && store.switchReturn}
	<button type="button" class="button small" onclick={() => store.undoSwitch()}>Undo switch</button>
{/if}

<style>
	.ways {
		--picker-bg: var(--panel);
		--picker-border: var(--line-strong);
		--picker-hover: var(--accent-soft);
		--pj-accent: var(--accent-text);
		--pj-ink: var(--text);
		--pj-ink-strong: var(--text);
		--pj-muted: var(--text-secondary);
		color: var(--text);
		max-width: 100%;
		min-width: 0;
	}
	:global(.journey) .ways {
		--pj-accent: inherit;
		--pj-ink: inherit;
		--pj-ink-strong: inherit;
		--pj-muted: inherit;
		--picker-bg: #0b1828;
		--picker-border: #435668;
		--picker-hover: #133442;
		color: var(--pj-ink-strong);
	}
	.integrated {
		--picker-bg: var(--surface);
		--picker-border: var(--rule);
		--picker-hover: var(--tint);
		--pj-accent: var(--tone);
		--pj-ink: var(--ink);
		--pj-ink-strong: var(--ink);
		--pj-muted: var(--soft);
		color: inherit;
	}
	.control {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 15px;
		line-height: 1.2;
		text-align: left;
	}
	.compass,
	.abbreviated {
		display: none;
	}
	.caption {
		font: 12px var(--font-mono);
	}
	strong {
		font-weight: 600;
	}
	.integrated .control {
		display: grid;
		grid-template-columns: auto minmax(0, auto) auto;
		grid-template-rows: auto auto;
		justify-content: start;
		align-content: center;
		gap: 3px 12px;
		min-height: 44px;
		font-size: clamp(17px, 1.1vw, 20px);
	}
	.integrated .caption {
		grid-column: 2;
		color: var(--tone);
		font: 700 0.64em/1.2 var(--font-mono);
		text-transform: uppercase;
		letter-spacing: 0.12em;
	}
	.integrated strong {
		grid-area: 2/2;
	}
	.integrated .compass {
		display: block;
		grid-area: 1/1/3;
		width: 2.05em;
		height: 2.05em;
		color: var(--tone);
	}
	.chevron {
		grid-area: 2/3;
		width: 1.05em;
		height: 1.05em;
		color: var(--pj-accent);
	}
	.open .chevron {
		transform: rotate(180deg);
	}
	.control:hover strong {
		text-decoration: underline;
		text-decoration-color: var(--pj-accent);
		text-underline-offset: 5px;
	}
	@media (max-width: 760px) {
		.integrated .control {
			gap: 3px 6px;
			font-size: 15px;
		}
		.method,
		.ways:not(.integrated) .caption {
			display: none;
		}
		.abbreviated {
			display: block;
		}
		.integrated .caption {
			font-size: 10px;
			letter-spacing: 0.07em;
		}
	}
	@media (max-width: 419px) {
		.integrated .control {
			grid-template-columns: 0 minmax(0, auto) auto;
			column-gap: 0;
		}
		.integrated .compass {
			display: none;
		}
		.chevron {
			margin-left: 5px;
		}
	}
</style>
