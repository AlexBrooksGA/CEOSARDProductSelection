<script lang="ts">
	import { workbook } from './work.svelte';
	let { practice = false }: { practice?: boolean } = $props();
	const series = [
		{ name: 'Slope A', values: [0, 1, 0, 0] },
		{ name: 'Slope B', values: [0, 2, 4, 6] }
	];
	const visits = [1, 2, 3, 4];
	const book = workbook();
	let visit = $state(0);
	let count = $derived(book.plotted.flat().filter(Boolean).length);
	let visible = (i: number, j: number) => !practice || book.plotted[i]![j];
	let readout = $derived(series.map(({ name, values }) => name + ' ' + values[visit] + ' mm').join(' · '));

	function plot(i: number, j: number) {
		visit = j;
		book.plotted[i]![j] = !book.plotted[i]![j];
	}
</script>

<figure class="night chart">
	<figcaption><span class="tag">Invented practice data <span>Norway</span></span>Movement towards the satellite (mm)</figcaption>
	{#if practice}
		<table>
			<caption class="visually-hidden">Select readings to plot or remove them</caption>
			<thead><tr><th>Visit</th>{#each visits as n}<th scope="col">{n}</th>{/each}</tr></thead>
			<tbody>
				{#each series as { name, values }, i}
					<tr class:second={i === 1}>
						<th scope="row"><span class="key"></span>{name}</th>
						{#each values as value, j}
							<td><button aria-label={name + ', visit ' + (j + 1) + ', ' + value + ' mm'}
								aria-pressed={visible(i, j)} onclick={() => plot(i, j)}>{value}</button></td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	{:else}
		<div class="legend">
			{#each series as { name }, i}
				<span class:second={i === 1}><span class="key"></span>{name}</span>
			{/each}
		</div>
	{/if}
	<div class="plot" class:practice>
		{#each [0, 1, 2, 3, 4, 5, 6] as tick}
			<div class="tick" style:bottom={tick / 6 * 100 + '%'}><span>{tick}</span></div>
		{/each}
		<svg viewBox="0 0 3 6" preserveAspectRatio="none" aria-hidden="true">
			{#each series as { values }, i}
				{#each values as value, j}
					{#if j > 0 && visible(i, j) && visible(i, j-1)}
						<line x1={j-1} x2={j} y1={6-values[j-1]!} y2={6-value} class:second={i === 1} />
					{/if}
				{/each}
			{/each}
		</svg>
		{#each visits as n, j}
			<div class="column" class:origin={j === 0} style:left={j / 3 * 100 + '%'} class:chosen={visit === j}>
				{#each series as { values }, i}
					{#if visible(i, j)}
						<span class="point" class:second={i === 1} style:bottom={values[j]! / 6 * 100 + '%'}></span>
					{/if}
				{/each}
				<button aria-label={'Inspect visit ' + n} aria-pressed={visit === j} onclick={() => visit = j}
					onpointerenter={(e) => { if (e.pointerType === 'mouse') visit = j; }}>
					<span>Visit {n}</span>
				</button>
			</div>
		{/each}
	</div>
	<div class="inspect">
		<output aria-live="polite">Visit {visit + 1} · {readout}</output>
		{#if practice}
			<button class="reset" onclick={() => { book.resetPlot(); visit = 0; }}>Reset plot</button>
		{/if}
	</div>
	{#if practice}
		<p role="status">{count === 8 ? 'All readings plotted. Compare the two lines.' : 'Select a value in the table to add or remove a point.'} <span>{count} / 8</span></p>
	{/if}
</figure>

<style>
	.chart { --a: #97e9e1; --series: var(--a); --plot-pad: clamp(32px, 5vw, 72px);
		background: #0a2738; border-radius: var(--radius-panel); padding: clamp(14px, 1.65vw, 32px); }
	.second { --series: var(--gold); }
	.tag { border-bottom: 1px solid var(--rule); padding-bottom: 12px; margin-bottom: 12px; flex-wrap: wrap; }
	.tag span, p span { margin-left: auto; color: var(--secondary); white-space: nowrap; }
	figcaption { font-size: 1.15rem; font-weight: 600; color: white; margin-bottom: 12px; }
	table { width: 100%; border-collapse: collapse; text-align: center; table-layout: fixed; }
	th:first-child { width: 26%; text-align: left; }
	td, th { padding: 3px; }
	tbody tr, .legend span { color: var(--series); }
	button { cursor: pointer; border: 0; background: transparent; }
	td button, .reset { font-weight: 600; border: 1px solid #6e8895; border-radius: var(--radius-control); min-height: 42px; }
	td button { width: 100%; font-family: var(--font-mono); }
	td button:hover, .reset:hover { border-color: currentColor; background: #1e4355; }
	td [aria-pressed=true] { background: var(--series); color: #061e2e; border-color: var(--series); }
	.legend, .inspect, p { display: flex; align-items: center; gap: 8px 20px; flex-wrap: wrap; }
	.key, .point { display: inline-block; width: 13px; height: 13px; background: var(--series); }
	.key { margin-right: 8px; }
	.second .key, .point.second { border-radius: 50%; }
	.plot { position: relative; height: clamp(200px, 28svh, 380px); margin: 30px var(--plot-pad) 56px; }
	.practice { height: clamp(168px, 20svh, 280px); }
	.tick { position: absolute; width: 100%; border-top: 1px solid #45606e; }
	.tick span { position: absolute; top: 0; right: calc(100% + 16px); transform: translateY(-50%); font: .875rem var(--font-mono); }
	svg { position: absolute; width: 100%; height: 100%; overflow: visible; }
	line { stroke-width: 3; vector-effect: non-scaling-stroke; stroke: var(--series); }
	line:not(.second) { stroke-dasharray: 7 5; }
	.column { position: absolute; height: 100%; width: 33.33%; transform: translateX(-50%); }
	.column::before { content: ''; position: absolute; height: 100%; left: 50%; border-left: 1px solid #45606e; }
	.chosen::before { border-color: #e2f2fd; }
	.point { position: absolute; left: 50%; transform: translate(-50%, 50%); outline: 2px solid #0a2738; }
	.point.second { width: 11px; height: 11px; }
	.origin .point + .point { width: 8px; height: 8px; outline-width: 1px; }
	.column button { position: absolute; inset: -10px 0 -48px; width: min(100%, 2 * var(--plot-pad)); left: 50%; transform: translateX(-50%); padding: 0; }
	.column button span { position: absolute; left: 50%; transform: translateX(-50%); bottom: 4px; padding: 6px; white-space: nowrap; font-size: .875rem; }
	.chosen button span { border-radius: var(--radius-control); background: #dcefe9; color: #061e2e; font-weight: 600; }
	.inspect { justify-content: space-between; border-top: 1px solid var(--rule); padding-top: 10px; }
	output { font-weight: 600; }
	.reset { padding: 6px 12px; font-size: .9rem; }
	p { margin-top: 10px; font-size: .9rem; }
	@media (max-width: 1050px) {
		.chart { --plot-pad: 32px; }
		.tag { gap: 4px; }
		table, output { font-size: .875rem; }
		th:first-child { width: 30%; }
		.key { width: 9px; height: 9px; margin-right: 4px; }
		.column button span { padding: 5px 2px; font-size: .8125rem; }
	}
</style>
