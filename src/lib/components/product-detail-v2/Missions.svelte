<script lang="ts">
	import { onMount } from 'svelte';
	import { missionEnded, type MimDetails, type MimMission, type MissionVisual } from '$lib/domain/mim';
	import type { Product } from '$lib/domain/types';
	import { missionRows, sceneFor } from './images';
	import { displayDate, lifetimes } from './timeline';
	import Observation from './Observation.svelte';
	import ExternalLink from '../ExternalLink.svelte';
	import MimMark from '../MimMark.svelte';

	let { details, product, visuals }: { details: MimDetails; product: Product; visuals: Record<string, MissionVisual> } = $props();
	let rows = $derived(missionRows(product, details.missions));
	let linked = $derived(rows.flatMap(row => row.mission ? [{
		...row, mission: row.mission, scene: sceneFor(product.id, row.artwork?.key ?? row.name)
	}] : []).sort((a, b) => (a.mission.launch_date ?? '').localeCompare(b.mission.launch_date ?? '')));
	let chart = $derived(lifetimes(linked.map(row => row.mission), details.source.as_of));
	let selected = $state<number | null>(null);
	let active = $derived(linked.find(r => r.mission.mission_id === selected) ?? linked.filter(r => r.scene).at(-1) ?? linked.at(-1));
	const shortStatus = (m: MimMission) => /^operational/i.test(m.status ?? '') ? 'Operational'
		: missionEnded(m, details.source.as_of ?? undefined) ? 'Complete' : m.status ?? 'Unknown';

	// Keep incoming mission links useful even though only one profile is shown.
	function followFragment() {
		const id = location.hash.match(/^#mim-mission-(\d+)$/)?.[1];
		if (id) selected = Number(id);
	}
	onMount(followFragment);
	const orbit = (m: MimMission) =>
		[m.orbit_type, m.orbit_altitude_km !== null ? `${m.orbit_altitude_km} km` : null, m.orbit_inclination_deg !== null ? `${m.orbit_inclination_deg}° inclination` : null, m.orbit_lst ? `${m.orbit_sense ? `${m.orbit_sense.toLowerCase()} ` : ''}local time ${m.orbit_lst}` : null]
			.filter(Boolean)
			.join(' · ') || null;
	const num = (value: number | null, unit: string) => (value === null ? '—' : `${Number(value.toPrecision(6))} ${unit}`);
</script>

<svelte:window onhashchange={followFragment} />

{#if linked.length}
	<section class="timeline panel" aria-labelledby="mim-heading">
		<div class="spread">
			<h3 id="mim-heading" class="label">Satellite lifetimes · {linked.length} {linked.length === 1 ? 'mission' : 'missions'}<MimMark /></h3>
			{#if chart}<span class="label">{chart.year} – {displayDate(chart.end)}</span>{/if}
		</div>
		{#if linked.length > 1}<p class="small secondary">Select a mission to see its sensor, orbit and observation details.</p>{/if}
		{#if chart}
			<div class="axis" aria-hidden="true">
				<div>
					{#each chart.ticks as t, i}
						<span class:interior={i > 0 && i < chart.ticks.length - 1} style:left="{t.left}%">{t.label}</span>
					{/each}
				</div>
			</div>
		{/if}
		<div role="group" aria-label="Mission lifetimes">
			{#each linked as row, i (row.mission.mission_id)}
				{@const m = row.mission}
				{@const bar = chart?.bars[i]}
				<button class="mission-row" type="button" aria-pressed={active === row} aria-controls="mission-profile"
					id="mim-mission-{m.mission_id}" onclick={() => selected = m.mission_id}>
					<b>{row.name}</b>
					<span class="track" aria-hidden="true">
						{#each chart?.ticks ?? [] as t}<i style:left="{t.left}%"></i>{/each}
						{#if bar}
							<span class="bar" class:live={!bar.complete} style:left="{bar.left}%" style:width="{bar.width}%"></span>
						{:else}<small>{m.launch_date ? displayDate(m.launch_date) : 'Dates unavailable'}</small>{/if}
					</span>
					<span class="visually-hidden">{displayDate(m.launch_date)}{#if bar} to {displayDate(bar.complete ? m.eol_date : details.source.as_of)}{/if}</span>
					<small>{shortStatus(m)}</small>
				</button>
			{/each}
		</div>
		<div id="mission-profile" aria-live="polite">
			{#if active}
				{@const m = active.mission}
				{@const icon = visuals[String(m.mission_id)]?.icon}
				{@const scene = active.scene}
				{@const sensors = details.instruments.filter(ins => active?.sensors.includes(ins.name_short ?? ''))}
				{@const ended = missionEnded(m, details.source.as_of ?? undefined)}
				<div class="profile">
					{#if icon}<img class="silhouette" src={icon} alt="{active.name} silhouette" loading="lazy" width="104" height="94" />{/if}
					<div class="description">
						<h3>{[active.name, active.sensors.join(' / ')].filter(Boolean).join(' · ')}</h3>
						{#if sensors.length}<p>{sensors.map(ins => ins.name_full).filter(Boolean).join(' · ')}</p>{/if}
						{#if !product.missions.includes(active.name)}<p>Related MIM record · individual contribution unconfirmed</p>{/if}
						<p>{displayDate(m.launch_date)} – {ended ? displayDate(m.eol_date) : m.status ?? 'End unknown'}</p>
						<p class="small secondary">{[orbit(m), m.repeat_cycle_days === null ? null : m.repeat_cycle_days + '-day orbit repeat', m.lead_agency].filter(Boolean).join(' · ')}</p>
						{#if !ended && m.eol_date}<p class="small secondary">Planned end of life · {displayDate(m.eol_date)}</p>{/if}
						<div class="row small">
							<ExternalLink href={m.mission_url}>Mission site</ExternalLink>
							<ExternalLink href={m.eoportal_url}>eoPortal</ExternalLink>
							<ExternalLink href="https://ceos-capabilities.org/mission/{m.mission_id}">MIM mission details</ExternalLink>
						</div>
					</div>
					{#if scene}{#key scene.file}<Observation {scene} compact />{/key}{/if}
				</div>
			{/if}
		</div>
		<p class="hint">Bars show mission lifetimes. Product availability can vary. {#if details.source.as_of}MIM snapshot · {displayDate(details.source.as_of)}.{/if}
			{#if linked.some(row => visuals[String(row.mission.mission_id)]?.icon)} Silhouettes · CEOS MIM Database (<ExternalLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</ExternalLink>).{/if}
		</p>
	</section>
{/if}

{#if rows.some(r => !r.mission)}
	<p><strong>Catalogue missions</strong> · {rows.filter(r => !r.mission).map(r => r.name).join(', ')}</p>
{/if}
	{#if details.note}<p class="hint">{details.note}</p>{/if}
	{#if details.constellations.length}
		<h3>Constellation{details.constellations.length > 1 ? 's' : ''}</h3>
		<div class="mim-grid">
			{#each details.constellations as constellation (constellation.constellation_id)}
				<article class="panel-subtle stack-tight" aria-labelledby="mim-constellation-{constellation.constellation_id}">
					<h4 id="mim-constellation-{constellation.constellation_id}">{constellation.name_full ?? constellation.name_short}<MimMark decorative /></h4>
					<dl class="facts compact-facts">
						<div class="fact"><dt>Status</dt><dd>{constellation.status ?? '—'}</dd></div>
						<div class="fact"><dt>Satellites active</dt><dd>{constellation.active_unit_count ?? '—'}{#if constellation.target_unit_count !== null}<span class="basis">of {constellation.target_unit_count} planned</span>{/if}</dd></div>
						<div class="fact"><dt>First launch</dt><dd>{constellation.first_launch_date ?? '—'}</dd></div>
						<div class="fact"><dt>Latest launch</dt><dd>{constellation.latest_launch_date ?? '—'}</dd></div>
						<div class="fact"><dt>Operator</dt><dd>{constellation.operator ?? '—'}</dd></div>
						{#if constellation.orbit_description}<div class="fact wide"><dt>Orbit</dt><dd>{constellation.orbit_description}</dd></div>{/if}
					</dl>
				</article>
			{/each}
		</div>
	{/if}


<div class="stack">
	<h3 class="label">Contributing instruments · {details.instruments.length}<MimMark /></h3>
	<div class="panel instruments">
		{#each details.instruments as instrument (instrument.instrument_id)}
			<article id="disclosure-mim-instrument-{instrument.instrument_id}">
				<div class="instrument-title">
					<h4><ExternalLink href="https://ceos-capabilities.org/instrument/{instrument.instrument_id}">{instrument.name_short ?? 'Instrument'}</ExternalLink></h4>
					<span>{instrument.name_full ?? instrument.instrument_types ?? 'Type unavailable'}</span>
					<span class="small secondary">{instrument.spatial_resolution_description ?? num(instrument.spatial_resolution_best_m, 'm')}</span>
				</div>
				<div class="options">
					<details>
						<summary>Sensor specifications</summary>
						<dl class="facts">
							<div class="fact"><dt>Type</dt><dd>{instrument.instrument_types ?? '—'}<MimMark decorative /></dd></div>
							<div class="fact"><dt>Operator</dt><dd>{instrument.operator ?? '—'}<MimMark decorative /></dd></div>
							<div class="fact"><dt>Status</dt><dd>{[instrument.status, instrument.maturity].filter(Boolean).join(' · ') || '—'}<MimMark decorative /></dd></div>
							<div class="fact"><dt>Spatial resolution<span class="display-only">instrument</span></dt><dd>{instrument.spatial_resolution_description ?? num(instrument.spatial_resolution_best_m, 'm')}<MimMark decorative /></dd></div>
							<div class="fact"><dt>Swath</dt><dd>{instrument.swath_width_description ?? num(instrument.swath_width_max_km, 'km')}<MimMark decorative /></dd></div>
							<div class="fact"><dt>Wavebands</dt><dd>{instrument.waveband_description ?? '—'}<MimMark decorative /></dd></div>
							{#if instrument.accuracy_description}<div class="fact wide"><dt>Accuracy (declared)</dt><dd>{instrument.accuracy_description}<MimMark decorative /><span class="basis">Agency-declared instrument accuracy; not independent validation of the product.</span></dd></div>{/if}
							{#if instrument.data_format_info}<div class="fact"><dt>Data formats</dt><dd>{instrument.data_format_info}<MimMark decorative /></dd></div>{/if}
						</dl>
						{#if instrument.sar}
							{@const sar = instrument.sar}
							<h4 class="sar-heading">Radar parameters<MimMark decorative /></h4>
							<dl class="facts">
								<div class="fact"><dt>Band</dt><dd>{sar.band ?? '—'}{#if sar.centre_frequency_ghz !== null}<span class="basis">{sar.centre_frequency_ghz} GHz centre frequency</span>{/if}</dd></div>
								<div class="fact"><dt>Polarisations</dt><dd>{sar.polarisations.join(', ') || '—'}{#if sar.polarisation_modes.length}<span class="basis">{sar.polarisation_modes.join(', ')}</span>{/if}</dd></div>
								<div class="fact"><dt>Look direction</dt><dd>{sar.look_direction ?? '—'}</dd></div>
							</dl>
							{#if sar.imaging_modes.length}
								<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
								<div class="table-wrap" role="region" tabindex="0" aria-labelledby="modes-{instrument.instrument_id}">
									<table class="mim-table">
										<caption id="modes-{instrument.instrument_id}">Imaging modes ({sar.imaging_modes.length})<MimMark decorative /></caption>
										<thead><tr><th scope="col">Mode</th><th scope="col">Resolution (az × rg)</th><th scope="col">Swath</th><th scope="col">Incidence</th><th scope="col">NESZ</th></tr></thead>
										<tbody>
											{#each sar.imaging_modes as mode, i (i)}
												<tr>
													<th scope="row">{mode.name ?? '—'}{#if mode.code}<span class="mono small secondary mode-code">{mode.code}</span>{/if}</th>
													<td>{mode.azimuth_resolution_m !== null || mode.range_resolution_m !== null ? `${mode.azimuth_resolution_m ?? '?'} × ${mode.range_resolution_m ?? '?'} m` : '—'}</td>
													<td>{num(mode.swath_km, 'km')}</td>
													<td>{mode.incidence_min_deg !== null && mode.incidence_max_deg !== null ? `${mode.incidence_min_deg}–${mode.incidence_max_deg}°` : '—'}</td>
													<td>{num(mode.nesz_db, 'dB')}</td>
												</tr>
											{/each}
										</tbody>
									</table>
								</div>
							{/if}
							{#if sar.source}<p class="hint">{sar.source}</p>{/if}
						{/if}
					</details>
					{#if instrument.measurements.length || instrument.measurement_description}
						<details class="measurements">
							<summary>Measurements (declared){instrument.measurements.length ? ' · ' + instrument.measurements.length : ''}</summary>
							{#if instrument.measurement_description}<p class="small secondary">{instrument.measurement_description}</p>{/if}
							{#if instrument.measurements.length}
								<ul>{#each instrument.measurements as measurement}<li>{measurement.name}</li>{/each}</ul>
							{/if}
						</details>
					{/if}
				</div>
			</article>
		{/each}
	</div>
	<p class="hint">Instrument resolution can differ from the delivered grid. The catalogue lists {product.instruments.join(', ') || 'no confirmed instruments'}.</p>
</div>
<details class="panel record">
	<summary>MIM product and mission records</summary>
	<div class="stack">
		{#each linked as row (row.mission.mission_id)}
			{@const m = row.mission}
			<div>
				<strong>{m.full_name ?? row.name}</strong> · {m.status ?? 'Status unknown'}
				{#if m.description}<p class="small">{m.description}</p>{/if}
				<div class="row small">
					<ExternalLink href={m.mission_url}>Mission site</ExternalLink>
					<ExternalLink href={m.eoportal_url}>eoPortal</ExternalLink>
				</div>
			</div>
		{/each}
	<h3>MIM product record<MimMark decorative /></h3>
	<dl class="facts">
		<div class="fact"><dt>MIM product</dt><dd>{details.product.product_name ?? '—'}<span class="basis mono">MIM #{details.product.product_id}</span></dd></div>
		<div class="fact"><dt>Level and type</dt><dd>{[details.product.level, details.product.type].filter(Boolean).join(' · ') || '—'}</dd></div>
		{#each details.product.instrument_links.filter((l) => l.provider_product_name || l.provider_product_code) as link (link.instrument_id)}<div class="fact"><dt>Provider product</dt><dd>{link.provider_product_name ?? '—'}{#if link.provider_product_code}<span class="basis mono">{link.provider_product_code}</span>{/if}</dd></div>{/each}
	</dl>
	{#if details.product.source}<p class="hint">Recorded source · {details.product.source}</p>{/if}
	</div>
</details>

<style>
	.timeline { --cols: 145px minmax(0,1fr) 122px; display:grid; gap:10px; }
	.timeline > * { min-width:0; }
	.axis, .mission-row { display:grid; grid-template-columns:var(--cols); align-items:center; width:100%; }
	.axis { height:24px; margin-top:4px; color:var(--text-muted); font:700 .8rem var(--font-mono); }
	.axis > div { grid-column:2; position:relative; }
	.axis span { position:absolute; white-space:nowrap; transform:translate(-50%,-50%); }
	.mission-row { padding:0; border:0; border-radius:7px; background:transparent; color:var(--text); cursor:pointer; text-align:left; min-height:46px; font:inherit; }
	.mission-row b { padding:6px 9px; }
	.mission-row > small { text-align:right; padding-right:10px; }
	.mission-row:hover { background:var(--panel-subtle); }
	.mission-row[aria-pressed=true] { background:var(--accent-soft); color:var(--accent-text); }
	.track { position:relative; height:100%; display:flex; align-items:center; justify-content:center; }
	.track i { position:absolute; inset-block:0; width:1px; background:var(--line); }
	.bar { position:absolute; height:12px; min-width:3px; background:color-mix(in srgb, var(--text-secondary) 66%, var(--panel)); border-radius:8px; }
	.live { background:var(--accent); }
	.live::after { content:''; position:absolute; right:-5px; top:-2px; height:16px; width:16px; background:var(--panel); border-radius:50%; border:3px solid var(--accent); }
	[aria-pressed=true] .bar { box-shadow:0 0 0 4px color-mix(in srgb, var(--accent) 20%, transparent); }
	.profile { display:grid; gap:18px; align-items:center; grid-template-columns:minmax(0,1fr); background:var(--panel-subtle); border:1px solid var(--line); border-radius:10px; padding:15px; margin-top:5px; }
	.profile:has(.silhouette) { grid-template-columns:100px minmax(0,1fr); }
	.profile:has(:global(figure)) { grid-template-columns:minmax(0,1fr) 32%; }
	.profile:has(.silhouette):has(:global(figure)) { grid-template-columns:100px minmax(0,1fr) 32%; }
	.silhouette { width:100%; object-fit:contain; }
	:global([data-theme="dark"]) .silhouette { filter:brightness(0) invert(1); }
	.description { display:grid; gap:4px; font-size:.95rem; }
	.description h3 { font-size:1.14rem; }
	.description .row { margin-top:4px; }
	.instruments { padding:0 18px; }
	article { padding-block:15px; }
	article + article { border-top:1px solid var(--line); }
	.instrument-title { display:grid; grid-template-columns:20% 42% 1fr; gap:10px; align-items:baseline; }
	h4 { margin:0; }
	.options { display:flex; flex-wrap:wrap; gap:6px 24px; font-size:.9rem; margin-top:6px; }
	.options details { max-width:100%; min-width:0; }
	.options details[open] { flex-basis:100%; }
	summary { color:var(--accent-text); font-weight:600; cursor:pointer; padding-block:5px; }
	details[open] > summary { margin-bottom:8px; }
	ul { margin:0; padding-left:20px; columns:2; column-gap:30px; }
	li { break-inside:avoid; margin-bottom:5px; }
	.mim-grid { display:grid; gap:12px; }
	@container record (max-width:740px) {
		.timeline { --cols:110px minmax(0,1fr) 105px; padding:14px; }
		.axis .interior:nth-child(even) { display:none; }
		.profile.profile:has(:global(figure)) { grid-template-columns:minmax(0,1fr); }
		.profile.profile:has(.silhouette) { grid-template-columns:78px minmax(0,1fr); }
		.profile :global(figure) { grid-column:1/-1; }
		.instrument-title { grid-template-columns:1fr; gap:4px; }
		ul { columns:1; }
	}
	@container record (max-width:500px) {
		.timeline { --cols:88px minmax(0,1fr) 84px; padding:12px; }
		.mission-row { font-size:.86rem; }
		.mission-row b { padding-left:5px; }
		.mission-row > small { padding-right:4px; font-size:.77rem; }
		.axis .interior { display:none; }
		.profile { gap:10px; padding:12px; }
		.profile.profile:has(.silhouette) { grid-template-columns:55px minmax(0,1fr); }
		.silhouette { align-self:start; height:64px; }
	}
	.table-wrap:focus-visible {
		outline: var(--focus-width) solid var(--accent);
		outline-offset: var(--focus-offset);
	}

	.compact-facts {
		grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
	}
	.fact.wide {
		grid-column: 1 / -1;
	}
	.mode-code {
		margin-left: 0.5em;
	}
	.sar-heading {
		margin-top: var(--space-1);
		font-size: 0.95rem;
	}
	.table-wrap {
		overflow-x: auto;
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
</style>
