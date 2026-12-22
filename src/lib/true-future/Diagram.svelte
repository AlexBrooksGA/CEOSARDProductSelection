<script lang="ts">
	import type { Snippet } from 'svelte';
	let { src, alt, children }: { src: string; alt: string; children?: Snippet } = $props();
	let dialog: HTMLDialogElement;
</script>

<div class="figure diagram">
	{#if children}{@render children()}{:else}<img {src} {alt} />{/if}
	<button class="expand" onclick={() => dialog.showModal()}>Enlarge diagram</button>
	<dialog bind:this={dialog} aria-label="Enlarged diagram">
		<button onclick={() => dialog.close()}>Close ×</button>
		<!-- Keyboard users need focus inside the overflow region to pan with arrow keys. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="pan" role="region" aria-label="Scroll to inspect the diagram" tabindex="0">
			<img {src} {alt} />
		</div>
	</dialog>
</div>

<style>
	.diagram { width: 100%; min-width: 0; container-type: inline-size; }
	img { border-radius: var(--radius-panel); }
	button {
		display: block;
		border: 0;
		background: none;
		color: var(--link);
		font-weight: 600;
		min-height: 44px;
		margin-left: auto;
		cursor: pointer;
	}
	.expand { display: none; }
	@container (max-width: 500px) {
		.expand { display: block; }
	}
	dialog { width: min(95vw, 960px); padding: 0 10px 12px; border: 0; border-radius: 12px; background: var(--panel); }
	dialog button { color: var(--accent-text); }
	dialog::backdrop { background: #041622bf; }
	.pan { max-height: 75svh; overflow: auto; }
	.pan img { min-width: 740px; }
</style>
