<script lang="ts">
	import { app } from '$lib/state/app.svelte';
	import { methods, type Way } from '$lib/domain/pilot';
	const store = app();
	let dialog: HTMLDialogElement;
	async function change(way: Way, restart = false) {
		dialog.close();
		await store.begin(way, restart);
	}
</script>

<button class="button small plain" onclick={() => dialog.showModal()}>Try versions</button>
<dialog bind:this={dialog} aria-labelledby="versions-title">
	<div class="spread">
		<h2 id="versions-title">Try versions</h2>
		<button class="button small" onclick={() => dialog.close()}>Close</button>
	</div>
	<p>Opening design</p>
	{#each ['From coast to canopy', 'Question first'] as name, i}
		{@const look = i ? 'b' : 'a'}
		<button
			class="option"
			aria-pressed={(store.explorer.look ?? 'a') === look}
			onclick={() => {
				void store.patch((d) => (d.look = look));
				dialog.close();
			}}
		>
			{look.toUpperCase()} · {name}
		</button>
	{/each}
	<p>Ways to explore</p>
	{#each Object.entries(methods) as [way, name]}
		<button class="option" aria-pressed={store.way === way} onclick={() => change(way as Way)}>{name}</button>
	{/each}
	<p class="hint">
		Switching keeps compatible answers. Review changes before applying. Restart clears draft answers only. Your filters, shortlist and notes stay.
	</p>
	<button class="button" onclick={() => change(store.way, true)}>Restart guided questions</button>
</dialog>

<style>
	dialog {
		background: var(--panel);
		color: var(--text);
		width: min(440px, 94vw);
		margin: auto;
		padding: 22px;
		border: 1px solid var(--line);
		border-radius: 14px;
		max-height: 92svh;
	}
	dialog::backdrop {
		background: #041225a6;
	}
	p {
		margin: 18px 0 8px;
		font-weight: 600;
	}
	.option {
		display: block;
		background: none;
		text-align: left;
		width: 100%;
		padding: 10px 12px;
		min-height: 46px;
		border: 0;
		border-radius: 6px;
		color: inherit;
		font-size: 15px;
		cursor: pointer;
	}
	.option:hover {
		background: var(--raised);
	}
	.option[aria-pressed='true'] {
		background: var(--accent-soft);
		color: var(--accent-text);
		font-weight: 600;
	}
	.option[aria-pressed='true']::after {
		content: '✓';
		float: right;
	}
</style>
