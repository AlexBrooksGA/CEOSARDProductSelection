<script lang="ts">
	/** Three fixed prompts that work for any question. The question on the right builds up as they're answered. */
	import { onMount } from 'svelte';
	import { lesson } from './links';
	import { compose, mark, words, type Part } from './question';
	import { behind } from './stories';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	const prompts: readonly [Part, string, string, string][] = [
		['see', 'What could you see or measure?', 'the water’s edge', 'Pick one thing you could point at.'],
		['where', 'Where?', 'Keta, Ghana', 'A place small enough to find on a map.'],
		['when', 'Compared with when?', 'since 2000', 'Change needs two dates.']
	];
	let asked = $derived(book.answers.asked?.trim() ?? '');
	let final = $derived(book.answers.final ?? '');
	let runs = $derived(final.trim() ? mark(final.trim(), book.parts) : compose(book.parts));
	let picture = $derived(behind(asked, [asked, ...Object.values(book.parts)].join(' ')));
	let editing = $state(false);
	let missing = $state(false);
	let area = $state<HTMLTextAreaElement>();
	let inputs = $state<Record<string, HTMLInputElement>>({});
	onMount(() => book.show('own'));
	/** Open the built question for rewording, or close it again. */
	function reword() {
		if (!editing && !final) book.write('final', book.shaped ? words(compose(book.parts)) : '');
		editing = !editing;
		if (editing) requestAnimationFrame(() => area?.focus());
	}
	function next(e: MouseEvent) {
		if (book.shaped) return;
		e.preventDefault();
		missing = true;
		const [part] = prompts.find(([id]) => !book.parts[id].trim())!;
		inputs[part]?.focus();
	}
</script>

<section class="stage shape">
	<div class="paper left">
		{#if asked}
			<p class="tag">You asked</p>
			<p class="asked">{asked}</p>
		{:else}
			<p class="tag">No question yet?</p>
			<p class="asked"><a href={lesson('ask')}>Type one first</a>, or start here.</p>
		{/if}
		{#each prompts as [part, label, example, hint] (part)}
			<div class="prompt {part}">
				<label for={'tf-' + part}>{label}</label>
				<!-- A hidden copy of the words sets the width, so the underline fits them. -->
				<span class="fit" data-words={book.answers[part] || example}>
					<input id={'tf-' + part} type="text" size="1" maxlength="60" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder={example} aria-describedby={'tf-' + part + '-hint'} value={book.answers[part] ?? ''}
						bind:this={inputs[part]}
						oninput={(e) => {
							editing = false;
							book.shape(part, e.currentTarget.value);
						}} />
				</span>
				<p id={'tf-' + part + '-hint'}>{#if part === 'see' && /\bbeach\b/i.test(asked)}Not “the beach”.{' '}{/if}{hint}</p>
			</div>
		{/each}
	</div>
	<div class="night right">
		<div class="backdrop">{#key picture.src}<Picture width={picture.width} height={picture.height} focus={picture} after={picture} />{/key}</div>
		<p class="credit">{picture.credit}</p>
		<div class="result">
			<p class="tag">{book.shaped ? 'Now it’s a question you can answer' : 'Your question so far'}</p>
			{#if editing}
				<label class="visually-hidden" for="tf-final">Your question, in your own words</label>
				<textarea id="tf-final" rows="4" maxlength="160" autocomplete="off" bind:this={area} value={final} oninput={(e) => book.write('final', e.currentTarget.value.replace(/\n/g, ' '))}></textarea>
			{:else}
				<h1 aria-live="polite" class:small={words(runs).length > 62}>
					{#each runs as { text, part, gap }, i (i)}{#if part}<span class="{part} run" class:gap>{text}</span>{:else}{text}{/if}{/each}
				</h1>
			{/if}
			<div class="actions">
				<a class="pill" href={lesson('find-out')} onclick={next}>Find out →</a>
				{#if book.shaped || editing}<button type="button" class="second" onclick={reword}>{editing ? 'Done' : 'Change the words'}</button>{/if}
			</div>
			<p class="unfinished" role="status">{missing && !book.shaped ? 'Fill in the last gaps first.' : ''}</p>
		</div>
	</div>
	<div class="top"><Bar step="shape" {discover} split /></div>
</section>

<style>
	.shape { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
	.top { position: absolute; inset: 0 0 auto; }
	.left { padding: 96px clamp(30px, 6.2vw, 120px) 34px max(16px, calc((100vw - var(--trim)) / 2)); }
	.asked { margin: 8px 0 clamp(18px, 3.6svh, 36px); color: var(--secondary); font-weight: 500; font-size: clamp(1.7rem, 2.75vw, 3.1rem); line-height: 1.12; letter-spacing: -0.04em; overflow-wrap: anywhere; }
	.prompt { padding-block: clamp(12px, 2svh, 19px) clamp(14px, 2.4svh, 23px); border-top: 1px solid var(--rule); }
	.prompt label { display: block; color: var(--tone); font-weight: 600; font-size: clamp(1.1rem, 1.31vw, 1.5rem); letter-spacing: -0.01em; }
	.prompt p { margin-top: 9px; font-size: clamp(1rem, 1.12vw, 1.25rem); }
	.see { --tone: var(--accent-text); --run: #5eead4; }
	.where { --tone: var(--cat-st); --run: #f0a27f; }
	.when { --tone: var(--info-fg); --run: #b9d0ff; }
	.fit { display: inline-grid; max-width: 100%; border-bottom: 3px solid var(--tone); font-weight: 600; font-size: clamp(1.6rem, 2.37vw, 2.7rem); line-height: 1.25; letter-spacing: -0.035em; }
	.fit::after { content: attr(data-words) ' '; visibility: hidden; white-space: pre; overflow: hidden; }
	.fit::after, .fit input { grid-area: 1 / 1; min-width: 0; }
	input { width: 100%; min-height: 44px; padding: 0; border: 0; border-radius: 3px; background: none; color: var(--ink); font: inherit; letter-spacing: inherit; }
	input::placeholder { color: var(--faint); opacity: 1; }
	input:focus-visible { outline: none; }
	.fit:focus-within { box-shadow: 0 3px 0 var(--gold); }
	.right { position: relative; display: flex; align-items: end; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --fx: 0.62; --fy: 0.34; --shade: linear-gradient(0deg, #041d2cf7 8%, #041d2cd9 46%, #041d2c00 82%), linear-gradient(180deg, #021625cc, #02162500 17%); }
	.credit { position: absolute; top: 96px; right: 28px; }
	.result { position: relative; width: 100%; padding: 200px max(28px, calc((100vw - var(--trim)) / 2 - 24px)) clamp(26px, 5.4svh, 50px) clamp(24px, 3.2vw, 60px); }
	.shape h1 { text-wrap: wrap; margin-top: 10px; font-size: clamp(2.3rem, min(4.5vw, 8.2svh), 5.2rem); line-height: 1.24; letter-spacing: -0.045em; text-wrap: wrap; overflow-wrap: anywhere; }
	h1.small { font-size: clamp(1.9rem, min(3.4vw, 6.2svh), 3.9rem); }
	.run { text-decoration: underline 5px var(--run); text-underline-offset: 0.2em; text-decoration-skip-ink: none; }
	.gap { color: #9fb6c2; text-decoration-style: dotted; }
	textarea { display: block; width: 100%; margin-top: 12px; padding: 10px 14px; border: 2px solid var(--gold); border-radius: 10px; background: #041d2cb3; color: #fff; font-weight: 600; font-size: clamp(1.5rem, 2.6vw, 3rem); line-height: 1.16; letter-spacing: -0.035em; resize: vertical; }
	.actions { margin-top: clamp(18px, 3.6svh, 36px); }
	.pill { min-height: 64px; }
	.unfinished { min-height: 1.4em; margin-top: 8px; color: var(--gold); font-weight: 600; }
	@media (max-width: 900px) {
		.shape { grid-template-columns: minmax(0, 1fr); }
		.left { padding: 72px 16px 26px; }
		.credit { top: 14px; right: 16px; font-size: 0.8rem; }
		.result { padding: 120px 16px 24px; }
		.top { color: var(--ink); }
	}
</style>
