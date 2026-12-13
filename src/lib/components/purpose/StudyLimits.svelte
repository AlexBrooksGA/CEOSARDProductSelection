<script lang="ts">
	import { tick } from 'svelte';
	import { CRITERIA, MODE_LABELS, isActiveMode } from '$lib/domain/criteria';
	import type { ExplorerState } from '$lib/domain/explorer';
	import type { CriterionName } from '$lib/domain/types';
	import { app } from '$lib/state/app.svelte';
	import CriterionEditor from '../CriterionEditor.svelte';
	let { criteria }: { criteria: ExplorerState['criteria'] } = $props();
	const store = app();
	const id = $props.id();
	let active = $state<CriterionName>();
	let count = $derived(Object.values(criteria).filter((s) => isActiveMode(s.mode)).length);
	async function expand(key: CriterionName) {
		active = active === key ? undefined : key;
		await tick();
		if (active) document.getElementById(id + key)?.scrollIntoView({ block: 'nearest' });
	}
</script>

<details class="customise">
	<summary>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d="M2 6h4m6 0h10M2 17h10m6 0h4" /><circle cx="9" cy="6" r="3" /><circle cx="15" cy="17" r="3" />
		</svg>
		<span>Adjust requirements and preferences</span>
		{#if count}<small>{count} active</small>{/if}
		<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
	</summary>
	<div class="limits">
		<p>Set a value, then choose Required or Preferred to use it.</p>
		{#each CRITERIA as def}
			{@const k = def.name}
			{@const setting = criteria[k]}
			{@const used = setting && isActiveMode(setting.mode)}
			<div class="row-limit" class:expanded={active === k} id={id + k}>
				<button type="button" class="toggle" onclick={() => expand(k)} aria-expanded={active === k} aria-controls={id + k + '-editor'}>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						{#if k === 'spatial_resolution_m'}<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6M9 9h6v6H9z" />
						{:else if k === 'revisit_days'}<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l3 2" />
						{:else if k === 'radiometric_bit_depth'}<path d="M4 20V15M9 20V11M14 20V7M19 20V3" />
						{:else}<circle cx="12" cy="12" r="9.5" /><ellipse cx="12" cy="12" rx="4" ry="9.5" /><path d="M3 12h18" />{/if}
					</svg>
					<span>{def.label}</span>
					<span class="setting" class:used={!!used}>
						{#if used && setting}{def.kind === 'number' ? def.comparator + ' ' + setting.value + ' ' + def.unit : setting.value} · {MODE_LABELS[
								setting.mode
							]}{:else}No limit{/if}
					</span>
					<svg class="indicator" viewBox="0 0 24 24" aria-hidden="true">
						<path d="M5 12h14" />{#if active !== k}<path d="M12 5v14" />{/if}
					</svg>
				</button>
				<div id={id + k + '-editor'} hidden={active !== k}>
					{#if active === k}
						<CriterionEditor
							pilot
							name={k}
							mode={setting?.mode ?? 'not_used'}
							value={setting?.value ?? def.defaultValue}
							onchange={(mode, value) => store.setDraftLimit(k, { mode, value })}
						/>
					{/if}
				</div>
			</div>
		{/each}
		{#if store.session.draftLimits}
			<button
				class="undo"
				onclick={() => {
					active = undefined;
					store.updateSession((data) => (data.draftLimits = ''));
				}}
			>
				Undo technical edits
			</button>
		{/if}
	</div>
</details>

<style>
	.customise {
		margin: 0 0 18px;
		max-width: 100%;
		border-block: 1px solid var(--rule);
		font-size: clamp(15px, 1.08vw, 18px);
		color: var(--ink);
		text-shadow: none;
	}
	.customise[open] {
		background: var(--surface);
		border: 1px solid var(--rule);
		border-radius: 14px;
		padding-inline: clamp(12px, 1.4vw, 22px);
	}
	summary,
	button {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 54px;
		cursor: pointer;
		font: inherit;
		font-weight: 600;
	}
	summary {
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary span {
		flex: 1;
	}
	svg {
		width: 21px;
		height: 21px;
		flex: none;
		fill: none;
		stroke: var(--tone);
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.arrow,
	.indicator {
		width: 18px;
	}
	[open] .arrow {
		transform: rotate(180deg);
	}
	button {
		width: 100%;
		text-align: left;
		color: inherit;
		border: none;
		padding: 0;
		background: none;
	}
	button:hover,
	summary:hover,
	.expanded .toggle {
		color: var(--tone);
	}
	button:focus-visible,
	summary:focus-visible {
		outline-color: var(--tone);
	}
	small {
		font: 12px var(--font-mono);
		color: var(--tone);
	}
	.limits p {
		color: var(--soft);
		font-size: 14px;
		line-height: 1.45;
		margin: 0 0 14px;
	}
	.row-limit {
		border-top: 1px solid var(--rule);
		scroll-margin: 90px 0 18px;
	}
	.toggle {
		font-size: 0.96em;
		display: grid;
		grid-template-columns: auto 1fr auto auto;
		gap: 10px;
		min-height: 59px;
	}
	.setting {
		font: 13px var(--font-mono);
		text-align: right;
		color: var(--soft);
	}
	.setting.used {
		color: var(--tone);
	}
	.undo {
		color: var(--tone);
		font-size: 14px;
		justify-content: flex-end;
		border-top: 1px solid var(--rule);
	}
	@media (max-width: 1100px) {
		.toggle {
			grid-template-columns: auto 1fr auto;
			gap: 3px 10px;
			padding-block: 10px;
		}
		.toggle svg {
			grid-row: 1 / 3;
		}
		.setting {
			grid-area: 2 / 2;
			text-align: left;
			font-size: 12px;
		}
		.indicator {
			grid-column: 3;
		}
	}
	@media (max-width: 500px) {
		summary {
			gap: 8px;
			padding-block: 9px;
		}
		small {
			display: none;
		}
	}
</style>
