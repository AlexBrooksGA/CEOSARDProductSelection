<script lang="ts">
	import { workbook, fields, type Prompt } from './work.svelte';
	let { ids }: { ids: Prompt[] } = $props();
	const book = workbook();
</script>

<div class="fields">
	{#each ids as id (id)}
		<label>
			<span><strong>{fields[id][0]}</strong><small class:visually-hidden={ids.length === 1}>{fields[id][1]}</small></span>
			<textarea rows="2" autocomplete="off" spellcheck="false" value={book.answers[id] ?? ''}
				oninput={(e) => book.write(id, e.currentTarget.value)}></textarea>
		</label>
	{/each}
</div>

<style>
	.fields { display: grid; gap: 12px; }
	:global(.exit) .fields { gap: clamp(12px, 1.6svh, 26px); }
	:global(.exit) textarea { min-height: clamp(5rem, 10svh, 9rem); }
	span { display: flex; align-items: baseline; justify-content: space-between; gap: 2px 12px; flex-wrap: wrap; margin-bottom: 5px; }
	small { color: var(--secondary); font-size: 0.86em; }
	textarea {
		display: block;
		width: 100%;
		resize: vertical;
		border: 1px solid var(--accent-text);
		border-radius: var(--radius-card);
		padding: 10px;
		background: var(--nav);
	}
</style>
