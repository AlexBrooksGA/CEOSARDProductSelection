<script lang="ts">
	import { CRITERION_BY_NAME, formatNumber, MODE_LABELS } from '$lib/domain/criteria';
	import type { CriterionMode, CriterionName } from '$lib/domain/types';

	interface Props {
		name: CriterionName;
		mode: CriterionMode;
		value: number | string;
		onchange: (mode: CriterionMode, value: number | string) => void;
		onremove?: () => void;
		pilot?: boolean;
	}
	let { name, mode, value, onchange, onremove, pilot = false }: Props = $props();
	let definition = $derived(CRITERION_BY_NAME[name]);
	let id = $derived(`criterion-${name}`);
	// Derived from the committed value; temporarily overridden while the user types.
	let text = $derived(definition.kind === 'number' ? formatNumber(Number(value)) : String(value));
	let error = $state<string | null>(null);
	let timer: ReturnType<typeof setTimeout> | undefined;
	let showHelp = $state(false);
	const quickValues = { spatial_resolution_m: [10, 30, 100], revisit_days: [1, 5, 16], radiometric_bit_depth: [8, 12, 16] };
	$effect(() => () => clearTimeout(timer));

	function commitNumber(raw: string, immediate = false) {
		if (definition.kind !== 'number') return;
		clearTimeout(timer);
		// Wait for the user to finish an intermediate entry such as "10." before committing.
		if (!immediate && /\.$/.test(raw.trim())) return;
		const parsed = Number(raw.trim());
		if (!raw.trim() || !Number.isFinite(parsed)) {
			error = `Enter a number in ${definition.unit}.`;
			return;
		}
		if (parsed < definition.min || parsed > definition.max) {
			error = `Enter a value from ${formatNumber(definition.min)} to ${formatNumber(definition.max)} ${definition.unit}.`;
			return;
		}
		if (definition.integer && !Number.isInteger(parsed)) {
			error = 'Enter a whole number.';
			return;
		}
		error = null;
		const apply = () => onchange(mode, parsed);
		if (immediate) apply();
		else timer = setTimeout(apply, 450);
	}
</script>

<fieldset class="criterion" class:pilot aria-describedby="{id}-help">
	<legend class="criterion-legend" class:visually-hidden={pilot}>
		<span>{definition.label}</span>
		{#if !pilot}<button type="button" class="button plain small" aria-expanded={showHelp} aria-controls="{id}-help" onclick={() => (showHelp = !showHelp)}>
				Explain this term
			</button>{/if}
	</legend>
	<p id="{id}-help" class="hint" hidden={!pilot && !showHelp}>{definition.help}</p>

	<div class="criterion-value">
		{#if definition.kind === 'number'}
			<label for="{id}-value" class="visually-hidden">{definition.label} limit in {definition.unit}</label>
			<span class="comparator" aria-hidden="true">{definition.comparator}</span>
			<input
				id="{id}-value"
				type="text"
				inputmode="decimal"
				autocomplete="off"
				list={pilot ? undefined : id + '-presets'}
				value={text}
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={error ? `${id}-error` : undefined}
				oninput={(event) => {
					text = event.currentTarget.value;
					commitNumber(text);
				}}
				onchange={(event) => commitNumber(event.currentTarget.value, true)}
			/>
			<span class="unit">{definition.unit}</span>
			{#if pilot}
				<div class="presets">
					{#each quickValues[name as keyof typeof quickValues] as preset}
						<button
							type="button"
							class:chosen={Number(text) === preset}
							aria-label={'Set ' + definition.label.toLowerCase() + ' to ' + preset + ' ' + definition.unit}
							onclick={() => {
								text = String(preset);
								commitNumber(text, true);
							}}
						>
							{preset}
							{definition.unit}
						</button>
					{/each}
				</div>
			{:else}<datalist id="{id}-presets">
					{#each definition.presets as preset (preset)}<option value={formatNumber(preset)}></option>{/each}
				</datalist>{/if}
		{:else if pilot}
			<span class="scope-heading">Minimum coverage</span>
			<div class="scope" role="radiogroup" aria-label="Minimum reported scope">
				{#each definition.options as option}
					<label><input type="radio" name="{id}-scope" checked={value === option} onchange={() => onchange(mode, option)} /><span>{option}</span></label>
				{/each}
			</div>
		{:else}
			<label for="{id}-value" class="visually-hidden">{definition.label}: minimum reported scope</label>
			<select id="{id}-value" value={String(value)} onchange={(event) => onchange(mode, event.currentTarget.value)}>
				{#each definition.options as option (option)}<option value={option}>{option} or broader</option>{/each}
			</select>
		{/if}
	</div>
	{#if error}<p id="{id}-error" class="error small" role="alert">{error}</p>{/if}

	<div class="criterion-mode">
		<div class="segmented" role="radiogroup" aria-label="{definition.label} importance">
			{#each ['required', 'preferred', 'not_used'] as option (option)}
				<label>
					<input type="radio" name="{id}-mode" value={option} checked={mode === option} onchange={() => onchange(option as CriterionMode, value)} />
					<span>{MODE_LABELS[option as CriterionMode]}</span>
				</label>
			{/each}
		</div>
		{#if onremove}<button type="button" class="button plain small" onclick={onremove}>
				Remove<span class="visually-hidden"> {definition.label} criterion</span>
			</button>{/if}
	</div>
	{#if pilot}
		<p class="impact">
			{mode === 'not_used'
				? 'This limit is ignored until you choose Required or Preferred.'
				: mode === 'required'
					? 'Records outside this limit or missing evidence appear separately.'
					: 'Products meeting this preference appear first within each group.'}
		</p>
	{:else if mode === 'not_used'}<p class="hint">Ignored: kept here but not used for screening.</p>{/if}
</fieldset>

<style>
	.criterion {
		display: grid;
		gap: 8px;
		padding: var(--space-1);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--panel);
	}
	.criterion-legend {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		width: 100%;
		padding: 0;
		font-weight: 600;
		font-size: 0.92rem;
		float: left;
	}
	.criterion-legend + * {
		clear: both;
	}
	.criterion-value {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.criterion-value input {
		max-width: 9rem;
		font-family: var(--font-mono);
	}
	.comparator,
	.unit {
		font-family: var(--font-mono);
		color: var(--text-secondary);
	}
	.criterion-mode {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
	}
	.error {
		color: var(--danger-fg);
	}
	.criterion.pilot {
		background: transparent;
		border: 0;
		border-radius: 0;
		padding: 0 0 18px;
		gap: 14px;
		font-size: 15px;
	}
	.pilot .hint,
	.pilot .unit,
	.pilot .comparator,
	.impact {
		color: var(--soft);
		margin: 0;
		font-size: 14px;
		line-height: 1.45;
	}
	.pilot .criterion-value {
		flex-wrap: wrap;
		gap: 8px;
	}
	.pilot .criterion-value input[type='text'] {
		padding: 8px 12px;
		width: 6.3em;
		min-height: 44px;
		background: var(--surface);
		border-color: var(--rule);
		color: var(--ink);
		font-size: 16px;
	}
	.pilot .criterion-value input[type='text']:focus {
		outline-color: var(--tone);
	}
	.presets,
	.scope {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
	}
	.presets {
		margin-left: auto;
	}
	.presets button,
	.scope span {
		color: var(--ink);
		font: 600 14px var(--font-sans);
		background: transparent;
		border: 1px solid var(--rule);
		border-radius: 8px;
		padding: 0 12px;
		cursor: pointer;
		min-height: 42px;
		display: flex;
		align-items: center;
	}
	.presets button.chosen,
	.presets button:hover,
	.scope span:hover {
		background: var(--tint);
		border-color: var(--tone);
	}
	.scope-heading {
		font-size: 14px;
		font-weight: 600;
	}
	.scope label {
		position: relative;
	}
	.scope input {
		position: absolute;
		inset: 0;
		opacity: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		cursor: pointer;
	}
	.scope input:checked + span {
		border-color: var(--tone);
		color: var(--tone);
		background: var(--tint);
	}
	.scope label:hover span {
		background: var(--tint);
	}
	.pilot .segmented {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		width: 100%;
		border-radius: 10px;
		background: var(--surface);
		border-color: var(--rule);
	}
	.pilot .segmented span {
		width: 100%;
		justify-content: center;
		min-height: 40px;
		padding: 4px 6px;
		border-radius: 7px;
		color: var(--soft);
	}
	.pilot .segmented input:checked + span {
		background: var(--tone);
		color: var(--contrast);
	}
	.pilot .segmented input[value='not_used']:checked + span {
		color: var(--ink);
		background: var(--tint);
	}
	.pilot input:focus-visible + span,
	.presets button:focus-visible {
		outline: 2px solid var(--tone);
		outline-offset: 2px;
	}
	.pilot .error {
		color: var(--invalid);
	}
	@media (max-width: 600px) {
		.presets {
			width: 100%;
			margin: 0;
		}
		.presets button {
			flex: 1;
			padding: 0 5px;
			justify-content: center;
		}
		.pilot .segmented span {
			padding-inline: 2px;
			font-size: 13px;
		}
	}
</style>
