<script lang="ts">
	import { quantityText, type MimInstrument } from '$lib/domain/mim';
	import MimMark from './MimMark.svelte';

	/** Radar band, polarisations and imaging modes of one SAR instrument, from the CEOS MIM database. */
	let { sar, instrumentId }: { sar: NonNullable<MimInstrument['sar']>; instrumentId: number } = $props();
</script>

<h4 class="sar-heading">Radar parameters<MimMark decorative /></h4>
<dl class="facts">
	<div class="fact"><dt>Band</dt><dd>{sar.band ?? '—'}{#if sar.centre_frequency_ghz !== null}<span class="basis">{sar.centre_frequency_ghz} GHz centre frequency</span>{/if}</dd></div>
	<div class="fact"><dt>Polarisations</dt><dd>{sar.polarisations.join(', ') || '—'}{#if sar.polarisation_modes.length}<span class="basis">{sar.polarisation_modes.join(', ')}</span>{/if}</dd></div>
	<div class="fact"><dt>Look direction</dt><dd>{sar.look_direction ?? '—'}</dd></div>
</dl>
{#if sar.imaging_modes.length}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="table-wrap" role="region" tabindex="0" aria-labelledby="modes-{instrumentId}">
		<table class="mim-table">
			<caption id="modes-{instrumentId}">Imaging modes ({sar.imaging_modes.length})<MimMark decorative /></caption>
			<thead><tr><th scope="col">Mode</th><th scope="col">Resolution (az × rg)</th><th scope="col">Swath</th><th scope="col">Incidence</th><th scope="col">NESZ</th></tr></thead>
			<tbody>
				{#each sar.imaging_modes as mode, i (i)}
					<tr>
						<th scope="row">{mode.name ?? '—'}{#if mode.code}<span class="mono small secondary mode-code">{mode.code}</span>{/if}</th>
						<td>{mode.azimuth_resolution_m !== null || mode.range_resolution_m !== null ? `${mode.azimuth_resolution_m ?? '?'} × ${mode.range_resolution_m ?? '?'} m` : '—'}</td>
						<td>{quantityText(mode.swath_km, 'km')}</td>
						<td>{mode.incidence_min_deg !== null && mode.incidence_max_deg !== null ? `${mode.incidence_min_deg}–${mode.incidence_max_deg}°` : '—'}</td>
						<td>{quantityText(mode.nesz_db, 'dB')}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}
{#if sar.source}<p class="hint">{sar.source}</p>{/if}

<style>
	.sar-heading {
		margin-top: var(--space-1);
		font-size: 0.95rem;
	}
	.table-wrap {
		overflow-x: auto;
	}
	.table-wrap:focus-visible {
		outline: var(--focus-width) solid var(--accent);
		outline-offset: var(--focus-offset);
	}
	.mim-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
		margin-top: var(--space-0);
	}
	.mim-table caption {
		text-align: left;
		font-weight: 600;
		padding-bottom: 4px;
	}
	.mim-table th,
	.mim-table td {
		padding: 6px 8px;
		border-bottom: 1px solid var(--line);
		text-align: left;
		vertical-align: top;
	}
	.mode-code {
		margin-left: 0.5em;
	}
</style>
