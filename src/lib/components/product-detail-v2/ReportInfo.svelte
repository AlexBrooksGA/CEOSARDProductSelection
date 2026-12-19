<script lang="ts">
	import { tick, onDestroy } from 'svelte';
	import type { CqasReport } from '$lib/domain/cqas';
	import ExternalLink from '../ExternalLink.svelte';
	import { reportSpecification } from './detail';

	let { report, isExample, versionDiffers, assessedVersion }: {
		report: CqasReport; isExample: boolean; versionDiffers: boolean; assessedVersion: string | null
	} = $props();
	let spec = $derived(reportSpecification(report.pfs));
	let host: HTMLDivElement;
	let trigger: HTMLButtonElement;
	let panel: HTMLDivElement;
	let open = $state(false);
	let pinned = false;
	let timer: ReturnType<typeof setTimeout>;

	function position() {
		if (!open || !panel) return;
		const rect = trigger.getBoundingClientRect();
		const { offsetWidth: width, offsetHeight: height } = panel;
		const top = rect.bottom + 4 + height > innerHeight ? rect.top - height - 4 : rect.bottom + 4;
		panel.style.left = Math.max(8, Math.min(rect.left - 16, innerWidth - width - 8)) + 'px';
		panel.style.top = Math.max(8, Math.min(top, innerHeight - height - 8)) + 'px';
	}
	function show() {
		clearTimeout(timer);
		open = true;
		void tick().then(position);
	}
	function close(restore = false) {
		clearTimeout(timer);
		open = pinned = false;
		if (restore) trigger.focus({ preventScroll: true });
	}
	function outside(event: Event) {
		if (open && !host.contains(event.target as Node)) close();
	}
	function leave() {
		if (!pinned) timer = setTimeout(() => {
			if (!pinned && !panel?.contains(document.activeElement)) close();
		}, 200);
	}
	onDestroy(() => clearTimeout(timer));
</script>

<svelte:window onpointerdown={outside} onfocusin={outside} onscroll={position} onresize={position}
	onkeydown={(e) => { if (open && e.key === 'Escape') { e.preventDefault(); close(true); } }} />
<div role="group" aria-label="Report notes" bind:this={host} onpointerenter={e => { if (e.pointerType === 'mouse') show(); }} onpointerleave={leave}>
	<button type="button" class="info-button" bind:this={trigger} aria-expanded={open} aria-controls="report-info"
		aria-label="About these C-QAS checks" onclick={() => { if (pinned) close(); else { pinned = true; show(); } }}>i</button>
	<div id="report-info" role="region" aria-label="C-QAS report information" bind:this={panel} hidden={!open}>
		<div class="spread"><strong>About these checks</strong><button class="button plain" type="button" onclick={() => close(true)}>Close</button></div>
		{#if isExample}<p>{report.status_note}</p>{/if}
		<p>Report specification · {report.pfs.name} v{report.pfs.version}</p>
		{#if versionDiffers}<p><strong>Different PFS version</strong> · The assessment used {assessedVersion}. Individual requirements may differ.</p>{/if}
		<p><ExternalLink href={spec.href}>{spec.label}</ExternalLink> · <a href="#assessment-heading" onclick={() => close()}>CEOS-ARD assessment{assessedVersion ? ' ' + assessedVersion : ''}</a></p>
	</div>
</div>

<style>
	.info-button { width:30px; height:30px; border-radius:50%; color:var(--accent-text); border:1px solid var(--accent); background:var(--panel); font:700 1rem var(--font-mono); cursor:pointer; }
	#report-info { position:fixed; z-index:30; padding:15px; max-height:calc(100dvh - 16px); overflow:auto; width:min(25rem, 100vw - 16px); background:var(--panel); border:1px solid var(--line-strong); border-radius:var(--radius-card); box-shadow:var(--shadow-hover); }
	p { margin-top:8px; }
</style>
