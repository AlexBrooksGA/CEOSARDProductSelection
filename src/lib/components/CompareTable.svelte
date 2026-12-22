<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { advice, role, methods } from '$lib/domain/pilot';
	import { buildComparison, OPTIONAL_GROUP_IDS } from '$lib/domain/comparison';
	import { guidanceStatus, outputNote, purposeSentence } from '$lib/domain/purpose';
	import type { Product } from '$lib/domain/types';
	import { app } from '$lib/state/app.svelte';
	import { compactFact } from '$lib/domain/facts';
	import ExternalLink from './ExternalLink.svelte';
	import MimFootnote from './MimFootnote.svelte';
	import MimMark from './MimMark.svelte';

	let { products }: { products: Product[] } = $props();
	const store = app();
	let allGroups = $derived(
		buildComparison(
			products,
			store.criteria,
			OPTIONAL_GROUP_IDS,
			store.provenanceMap,
			store.purposeAnswers
				? {
						sentence: purposeSentence(store.purposeAnswers, store.guidance, { includePrivate: store.purposeContext?.kind === 'ok' && store.purposeContext.source === 'session' }),
						statusLabel: guidanceStatus(store.guidance, store.purposeAnswers).label,
						outputNote: outputNote(store.guidance, store.purposeAnswers),
						guidance: store.guidance,
						answers: store.purposeAnswers,
						checks: store.purposeChecks,
						outcome: (productId, checkId) => store.checkOutcome(productId, checkId),
						detailHref: (product) => store.href(`/products/${encodeURIComponent(product.id)}`)
					}
				: null,
			{ summaries: store.cqasSummaries, detailHref: (product) => store.href(`/products/${encodeURIComponent(product.id)}`) },
			store.mimSummaries
		)
	);
	const tabs = ['Essentials', 'Technical', 'Assessment', 'Quality', 'Checks', 'Sources'];
	let scroller: HTMLDivElement;
	let active = $state('Essentials');
	let differences = $state(false);
	const sections: Record<string, string[]> = {
		Technical: ['technical', 'access', 'instrument'], Assessment: ['assessment'],
		Quality: ['quality'], Checks: ['requirements'], Sources: ['provenance']
	};
	const core = ['spatial', 'record-period', 'coverage', 'revisit', 'format', 'access', 'status'];
	let groups = $derived.by(() => {
		const rows = allGroups.flatMap(group => group.rows);
		const essentials = core.flatMap(id => rows.filter(row => row.id === id && row.cells.some(cell => cell.text || cell.link)));
		const remaining = Object.entries(sections).flatMap(([section, ids]) => ids.flatMap(id =>
			allGroups.filter(group => group.id === id).map(group => ({
				...group, section, rows: group.rows.filter(row => !core.includes(row.id) && row.id !== 'conditions')
			}))
		));
		return [{ id: 'essentials', section: 'Essentials', title: '', description: '', rows: essentials }, ...remaining]
			.map(group => ({...group, rows: group.rows.filter(row => !differences || row.differs)}))
			.filter(group => group.rows.length || (group.id === 'requirements' && store.study && !differences));
	});

	function jump(name: string) {
		const target = scroller.querySelector<HTMLElement>(`tbody[data-section="${name}"]`);
		if (!target) return;
		const top = target.getBoundingClientRect().top - scroller.querySelector('thead th')!.getBoundingClientRect().bottom;
		scroller.scrollTop += top;
		active = name;
	}

	function trackSection() {
		const bottom = scroller.querySelector('thead th')!.getBoundingClientRect().bottom;
		const bodies = [...scroller.querySelectorAll<HTMLElement>('tbody[data-section]')];
		const atEnd = scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
		const visible = atEnd ? bodies.at(-1) : bodies.filter(el => el.getBoundingClientRect().top <= bottom + 2).at(-1);
		active = (visible ?? bodies[0])?.dataset.section ?? '';
	}

	onMount(() => {
		const fields = store.explorer.fields;
		if (fields.length) jump(fields.includes('provenance') ? 'Sources' : 'Technical');
	});

	function brief(label: string, text: string) {
		if (label === 'Access') {
			if (/no cost|free of charge|free and open/i.test(text)) return 'No cost';
			if (/Search EOWEB/.test(text)) return 'EOWEB archive';
		}
		if (label === 'Reported coverage') return text.replace(/^Global (?:— Global )?/i, 'Global · ');
		return compactFact({ label, value: text }).value;
	}

	let showsMim = $derived(groups.some((group) => group.rows.some((row) => row.cells.some((cell) => cell.mim && cell.text))));
	$effect(() => {
		void store.ensureProvenance(products.map((product) => product.id));
	});
</script>

<div class="stack">
	<div class="spread">
		<div class="row" role="group" aria-label="Comparison fields">
			{#each tabs as name}
				<button class="button small" aria-current={active === name ? 'location' : undefined}
					disabled={!groups.some(group => group.section === name)} onclick={() => {
						jump(name);
						store.patch(draft => { draft.fields = name === 'Technical' ? ['technical', 'instrument'] : name === 'Sources' ? ['provenance'] : []; });
					}}>{name}</button>
			{/each}
		</div>
		<label class="check"><input type="checkbox" bind:checked={differences} onchange={async () => { await tick(); trackSection(); }} /> Show differences only</label>
	</div>
	{#if !groups.length}<p role="status">No {differences ? 'differences' : 'values'} across these datasets.</p>{/if}
	<!-- A focusable scroll region lets keyboard users scroll a wide comparison. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="table-scroll" bind:this={scroller} onscroll={trackSection} role="region" aria-labelledby="compare-caption" tabindex="0">
		<table class="compare">
			<caption class="visually-hidden" id="compare-caption">Side-by-side comparison of {products.length} products. “Differs” marks a different value, not a worse one.</caption>
			<thead>
				<tr>
					<th class="corner" scope="col">Characteristic</th>
					{#each products as product (product.id)}
						<th scope="col">
							<a href={store.href(`/products/${encodeURIComponent(product.id)}`)}>{product.product_name}</a>
							<span class="small secondary col-provider">{product.provider ?? 'Provider not reported'}</span>
							<button type="button" class="button small plain" onclick={() => store.toggleCompare(product.id)}>×<span class="visually-hidden">Remove column {product.product_name} (stays on shortlist)</span></button>
						</th>
					{/each}
				</tr>
			</thead>
			{#each groups as group (group.id)}
				<tbody data-section={group.section}>
					{#if store.study && group.id === 'requirements' && !differences}
						{@const { method, answers } = store.study}
						{@const a = advice(method, answers)}
						<tr class="group-row"><th scope="colgroup" colspan={products.length + 1}>{methods[method]} · {a.priority} {a.check}</th></tr>
						<tr><th scope="row">Pilot interpretation · unreviewed</th>
							{#each products as p}<td>{role(method, answers, p).join(' · ')} {#if method === 'measure'}{store.presentProduct(p).reasons.map((r) => r.text).join(' ') || 'No limits supplied. Check the reported values below.'}{:else}{store.presentProduct(p).headline}{/if}</td>{/each}
						</tr>
					{/if}
					{#if group.title}
						<tr class="group-row">
							<th scope="colgroup" colspan={products.length + 1}>
								<span class="group-title">{group.title}</span>
								<span class="small secondary group-description">{group.description}</span>
							</th>
						</tr>
					{/if}
					{#each group.rows as row (row.id)}
						{@const shared = row.cells.every(c => c.detail === row.cells[0]?.detail) ? row.cells[0]?.detail : null}
						<tr class:differs={row.differs}>
							<th scope="row">
								{row.label}
								{#if row.differs}<span class="differs-label">Differs</span>{/if}
								{#if row.help || shared}<details class="row-help small secondary"><summary>About <span class="visually-hidden">{row.label}</span></summary>{row.help} {shared}</details>{/if}
								{#if row.incomparable}<span class="row-help small incomparable">{row.incomparable}</span>{/if}
							</th>
							{#if row.cells.every(cell => !cell.text && !cell.link && !cell.links?.length && cell.missingText === row.cells[0]?.missingText)}
								<td colspan={products.length}><span class="missing">{row.cells[0]?.missingText ?? 'Not established in this catalogue'}</span></td>
							{:else}
								{#each row.cells as cell, index (index)}
									{@const short = group.id === 'essentials' && cell.text ? brief(row.label, cell.text) : cell.text}
									<td>
										{#if cell.text}
											<span class={cell.state ? `state ${cell.state}` : ''}>{cell.state === 'met' ? '✓ ' : cell.state === 'outside' ? '△ ' : cell.state === 'unknown' ? '? ' : ''}{short}</span>{#if cell.mim}<MimMark />{/if}
											{#each cell.lines ?? [] as line (line)}<span class="detail">{line}</span>{/each}
										{:else}
											<span class="missing">{cell.missingText ?? 'Not established in this catalogue'}</span>
										{/if}
										{#if row.id === 'cqas' && cell.detail}
											<span class="detail small secondary">{cell.detail}</span>
										{:else if short !== cell.text || (cell.detail && !shared)}
											<details class="detail small secondary"><summary>Details</summary>{short !== cell.text ? cell.text : ''} {shared ? '' : cell.detail}</details>
										{/if}
										{#if cell.link}<span class="detail"><ExternalLink href={cell.link.url} class="button small">{cell.link.label}<span class="visually-hidden"> for {products[index]?.product_name}</span></ExternalLink></span>{/if}
										{#if cell.links?.length}
											<span class="detail small">{#each cell.links as link, i (link.url)}{#if i}<span aria-hidden="true">&nbsp;·&nbsp;</span>{/if}{#if link.internal}<a href={link.url}>{link.label}<span class="visually-hidden"> for {products[index]?.product_name}</span></a>{:else}<ExternalLink href={link.url}>{link.label}<span class="visually-hidden"> for {products[index]?.product_name}</span></ExternalLink>{/if}{/each}</span>
										{/if}
									</td>
								{/each}
							{/if}
						</tr>
					{/each}
				</tbody>
			{/each}
		</table>
	</div>
	{#if showsMim && store.mimSource}<MimFootnote source={store.mimSource} />{/if}
</div>

<style>
	.button[aria-current] { color: var(--accent-text); background: var(--accent-soft); border-color: var(--accent); }
	summary { cursor: pointer; color: var(--text-secondary); }
	thead th { position: sticky; top: 0; background: var(--raised); z-index: 3; box-shadow: 0 1px var(--line); }
	thead .corner { width: 19%; left: 0; z-index: 4; min-width: 120px; }
	thead .button { position: absolute; right: 4px; top: 4px; font-size: 1.2rem; }
	thead th:not(.corner) { padding-right: 40px; }
	.table-scroll {
		/* Positioned so visually hidden text inside cells cannot escape the scroll region. */
		position: relative;
		overflow: auto;
		max-height: 76dvh;
		scroll-padding-top: 120px;
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--panel);
	}
	.compare {
		width: 100%;
		min-width: 740px;
		overflow-wrap: anywhere;
		border-collapse: separate;
		border-spacing: 0;
		table-layout: fixed;
		font-size: 0.92rem;
	}
	caption {
		padding: 10px 14px;
		text-align: left;
		color: var(--text-secondary);
		font-size: 0.85rem;
	}
	th,
	td {
		padding: 9px 12px;
		border-top: 1px solid var(--line);
		text-align: left;
		vertical-align: top;
	}
	thead th {
		min-width: 200px;
		font-size: 1rem;
	}
	thead th a {
		color: var(--text);
		font-weight: 600;
	}
	.col-provider {
		display: flex;
		margin-top: 4px;
	}
	.corner {
		border-top: 0;
	}
	tbody th[scope='row'] {
		position: sticky;
		left: 0;
		z-index: 1;
		width: 220px;
		min-width: 180px;
		background: var(--panel);
		font-weight: 600;
	}
	.group-row th {
		background: var(--raised);
		padding-block: 10px;
	}
	.group-title {
		display: block;
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.group-description {
		display: block;
		font-weight: 400;
		margin-top: 2px;
	}
	tr.differs th[scope='row'] {
		box-shadow: inset 3px 0 0 var(--diff-bar);
	}
	.differs-label {
		display: inline-block;
		margin-left: 6px;
		padding: 0 6px;
		border: 1px solid var(--diff-bar);
		border-radius: 4px;
		font-size: 0.7rem;
		font-weight: 700;
		vertical-align: 1px;
	}
	.row-help,
	.detail {
		display: block;
		margin-top: 4px;
		font-weight: 400;
	}
	.incomparable {
		color: var(--warn-fg);
	}
	@media (max-width: 767px) {
		tbody th[scope='row'] {
			width: 128px;
			min-width: 118px;
			font-size: 0.85rem;
		}
		thead th {
			min-width: 170px;
		}
		thead .corner { width: 126px; }
	}
</style>
