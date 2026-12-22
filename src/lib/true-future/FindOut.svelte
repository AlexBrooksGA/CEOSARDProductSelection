<script lang="ts">
	/** Three ways to answer the question. Each one warns the student what might fool them. */
	import { onMount } from 'svelte';
	import { lesson } from './links';
	import { pdf } from './pdf';
	import { drawSheet, toJpeg } from './poster';
	import { advice } from './question';
	import { prepareSaving, saveFile } from './save';
	import { behind } from './stories';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	let question = $derived(book.sentence || book.answers.asked?.trim() || '');
	let about = $derived([book.answers.asked, question, ...Object.values(book.parts)].join(' '));
	let help = $derived(advice(about, book.parts.where));
	let picture = $derived(behind(book.answers.asked, about));
	let starters = $state(false);
	let status = $state('');
	onMount(() => {
		book.show('own');
		prepareSaving();
	});
	async function sheet() {
		status = 'Making the sheet…';
		try {
			const page = await drawSheet({ question, see: book.parts.see, where: book.parts.where, how: help.measure.how, fool: help.measure.fool });
			const file = pdf([{ jpeg: new Uint8Array(await (await toJpeg(page)).arrayBuffer()), width: page.width, height: page.height }], [210, 297]);
			const result = await saveFile('true-future-record-sheet.pdf', file);
			status = result === 'saved' ? 'Saved. Print it on A4.' : result === 'declined' ? 'Not saved. You can try again.' : 'This page can’t save files here.';
		} catch {
			status = 'The sheet couldn’t be made. Try again.';
		}
	}
</script>

{#snippet fool(text: string)}
	<div class="fool"><p class="tag">What might fool you</p><p>{text}</p></div>
{/snippet}

<section class="stage paper find">
	<Bar step="find-out" {discover} />
	<div class="frame">
		<p class="question">{#if question}{question}{:else}<a href={lesson('ask')}>Ask a question first</a>, or see how it works.{/if}</p>
		<h1>How will you find out?</h1>
		<div class="ways">
			<section class="night space">
				<div class="backdrop">{#key picture.src}<Picture width={picture.width} height={picture.height} focus={picture} after={picture} />{/key}</div>
				<h2>Look from space</h2>
				<p>{help.space.how}</p>
				{@render fool(help.space.fool)}
				<a href={help.site.href} target="_blank" rel="noreferrer">{help.site.name} <span aria-hidden="true">↗</span></a>
			</section>
			<section>
				<h2>Go and measure</h2>
				<p>{help.measure.how}</p>
				{@render fool(help.measure.fool)}
				<div class="do"><button type="button" class="second" onclick={sheet}>Print a record sheet</button><span role="status">{status}</span></div>
			</section>
			<section>
				<h2>Ask a person</h2>
				<p>{help.person.how}</p>
				{@render fool(help.person.fool)}
				{#if starters}
					<ol>{#each help.ask as line (line)}<li>{line}</li>{/each}</ol>
				{:else}
					<button type="button" class="second" onclick={() => (starters = true)}>Get three starter questions</button>
				{/if}
			</section>
		</div>
		<p class="next">Found something? <a href={lesson('share')}>Put it on a poster →</a></p>
	</div>
</section>

<style>
	.find { display: grid; grid-template-rows: auto 1fr; }
	.question { font-size: clamp(1.1rem, 1.5vw, 1.7rem); line-height: 1.3; overflow-wrap: anywhere; }
	.find h1 { text-wrap: wrap; margin: 10px 0 0 -0.03em; font-size: clamp(2.7rem, min(5.75vw, 10.4svh), 6.8rem); letter-spacing: -0.045em; }
	/* The cards share four rows, so the warnings and the last lines sit level. */
	.ways { display: grid; grid-template: auto auto 1fr auto / 1.276fr 1fr 1fr; gap: 0 24px; margin-top: clamp(22px, 5svh, 48px); }
	section section { position: relative; display: grid; grid-row: span 4; grid-template-rows: subgrid; justify-items: start; min-height: clamp(440px, 58.8svh, 640px); padding: 30px; border: 1px solid var(--line); border-radius: var(--radius-panel); background: var(--panel); overflow: hidden; }
	section .space { border: 0; background: #041d2c; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --fx: 0.62; --fy: 0.4; --shade: linear-gradient(0deg, #041d2ce0, #041d2cc4 70%, #041d2c99); }
	.space > :not(.backdrop) { position: relative; }
	h2 { font-size: clamp(1.7rem, 2.5vw, 2.9rem); line-height: 1.1; letter-spacing: -0.04em; }
	.space h2 { font-size: clamp(2.1rem, 3.35vw, 3.9rem); }
	section section > p { margin-top: 16px; font-size: clamp(1.08rem, 1.37vw, 1.55rem); line-height: 1.45; }
	.fool { align-self: center; margin-block: 24px; padding: 2px 0 2px 16px; border-left: 5px solid #d9b46a; }
	.space .fool { border-color: var(--gold); }
	.fool .tag { color: var(--warn-fg); font-size: 0.8rem; }
	.space .fool .tag { color: var(--gold); }
	.fool p + p { margin-top: 4px; color: var(--ink); font-size: clamp(1.02rem, 1.25vw, 1.4rem); line-height: 1.38; }
	.space > a { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; font-size: clamp(1.1rem, 1.37vw, 1.55rem); }
	.second { font-size: clamp(1.1rem, 1.37vw, 1.55rem); }
	.do { display: flex; flex-wrap: wrap; align-items: center; gap: 0 14px; }
	.do span { font-weight: 600; }
	ol { margin: 0; padding-left: 1.3em; font-weight: 600; font-size: clamp(1rem, 1.15vw, 1.3rem); line-height: 1.35; }
	li + li { margin-top: 8px; }
	li::marker { color: var(--link); }
	.next { margin-block: 22px 30px; font-size: clamp(1.05rem, 1.25vw, 1.4rem); }
	@media (max-width: 1000px) {
		.ways { grid-template: none / minmax(0, 1fr); gap: 14px; }
		section section { grid-row: auto; grid-template-rows: none; min-height: 0; padding: 22px 20px; }
	}
</style>
