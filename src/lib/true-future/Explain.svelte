<script lang="ts">
	import { onMount } from 'svelte';
	import { lesson } from './links';
	import { frame, patchA, pictures } from './palaw';
	import { certainty, reply } from './replies';
	import { fields, workbook, type Prompt } from './work.svelte';
	import Bar from './Bar.svelte';
	import Explanation from './Explanation.svelte';
	import Picture from './Picture.svelte';
	import Ring from './Ring.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	const lines = [
		['notice', 'Look at patch A in both years. What do you see?', 'patch A went from tan in 2010 to…'],
		['think', 'NASA reports that mangroves returned to former rice fields here.', 'mangroves grew back, because…'],
		['check', 'What could show that you’re wrong?', 'local records, to see if…']
	] as const;
	const sources = ['I can see it', 'Someone reported it', 'I’m guessing'];
	let active = $state<Prompt>('notice');
	let areas = $state<Record<string, HTMLTextAreaElement>>({});
	function fit(area?: HTMLTextAreaElement) {
		if (!area) return;
		area.style.height = 'auto';
		area.style.height = area.scrollHeight + 'px';
	}
	// The active line is larger, so every line is measured again when the focus moves.
	$effect(() => {
		void active;
		void book.answers;
		for (const area of Object.values(areas)) fit(area);
	});
	onMount(() => {
		book.show('forest');
		const refit = () => Object.values(areas).forEach(fit);
		void document.fonts?.ready.then(refit);
		addEventListener('resize', refit);
		return () => removeEventListener('resize', refit);
	});
</script>

<section class="stage paper explain">
	<div class="main">
		<Bar step="explain" {discover} />
		<h1 class="visually-hidden">What would you tell the scientist?</h1>
		<div class="lines">
			{#each lines as [id, hint, example] (id)}
				{@const value = book.answers[id] ?? ''}
				{@const answer = reply(id, value)}
				<div class="line" class:active={active === id}>
					<label for={'tf-' + id}>{fields[id][0]}</label>
					<textarea id={'tf-' + id} rows="1" autocomplete="off" spellcheck="false" placeholder={example} aria-describedby={'tf-' + id + '-hint'} {value}
						bind:this={areas[id]} onfocus={() => (active = id)}
						oninput={(e) => {
							book.write(id, e.currentTarget.value);
							fit(e.currentTarget);
						}}></textarea>
					<p class="hint" id={'tf-' + id + '-hint'} hidden={active !== id}>{hint}</p>
					<div aria-live="polite">
						{#if answer}<p class="reply" class:good={answer.good}><strong>{answer.lead}</strong> {answer.text}</p>{/if}
					</div>
					{#if id !== 'check' && (active === id || book.choices.picks[id])}
						<div class="sources" role="group" aria-label={'How do you know? ' + fields[id][0]}>
							{#each sources as source (source)}
								<button type="button" aria-pressed={book.choices.picks[id] === source} onclick={() => book.pick(id, source)}>{source}</button>
							{/each}
						</div>
					{/if}
				</div>
			{/each}
		</div>
		<details>
			<summary>See one possible report</summary>
			<Explanation kind="example" />
		</details>
		<div class="end">
			<div class="sure">
				<label for="tf-sure">How sure are you?</label>
				<output for="tf-sure">{certainty(book.choices.sure)}</output>
				<input id="tf-sure" type="range" min="0" max="100" bind:value={book.choices.sure} onchange={() => book.saveChoices()} aria-valuetext={certainty(book.choices.sure)} />
			</div>
			<div class="on">
				<a class="pill" href={lesson('share')}>Make my poster →</a>
				<a class="second" href={lesson('wonder-forest')}>So now I’m wondering… →</a>
			</div>
		</div>
	</div>
	<div class="evidence night">
		{#each [2010, 2026] as const as year (year)}
			<figure>
				<Picture {...frame} focus={patchA} after={{ ...pictures[year], alt: `Patch A in ${year} is ${year === 2010 ? 'tan' : 'dark green'}.` }}>
					{#snippet marks()}<Ring x={patchA.x / frame.width} y={patchA.y / frame.height} name="A" />{/snippet}
				</Picture>
				<figcaption>{year}</figcaption>
			</figure>
		{/each}
		<span class="differs">Differs</span>
	</div>
</section>

<style>
	.explain { display: grid; grid-template-columns: minmax(0, 1fr) 31%; }
	.main { display: flex; flex-direction: column; padding: 0 clamp(20px, 3.2vw, 60px) clamp(22px, 4svh, 40px) max(16px, calc((100vw - var(--trim)) / 2)); }
	.main :global(.bar) { width: 100%; margin: 0; }
	.lines { display: grid; margin-top: 14px; }
	.line { padding-block: 16px; border-top: 1px solid var(--rule); }
	.line:first-child { border: 0; }
	label { display: block; color: var(--link); font-weight: 600; letter-spacing: -0.03em; font-size: 1.35rem; line-height: 1.1; }
	textarea {
		display: block; width: 100%; min-height: 0; resize: none; overflow: hidden; border: 0; padding: 4px 0; background: none; color: var(--ink);
		font-size: clamp(1.35rem, 1.75vw, 1.8rem); font-weight: 600; letter-spacing: -0.03em; line-height: 1.18;
	}
	textarea::placeholder { color: var(--secondary); opacity: 0.72; }
	textarea:focus-visible { outline: none; box-shadow: 0 3px 0 var(--accent); }
	.active label { font-size: clamp(1.7rem, 2.9vw, 3.1rem); letter-spacing: -0.045em; }
	.active textarea { font-size: clamp(1.9rem, 3.5vw, 3.8rem); letter-spacing: -0.045em; line-height: 1.06; }
	.hint { margin-top: 10px; font-size: 1.05rem; }
	.reply { display: inline-block; margin-top: 12px; padding: 11px 17px; border-radius: 4px 14px 14px; background: var(--gold); color: #041d2c; font-size: 1.08rem; line-height: 1.35; }
	.reply.good { background: var(--ok-bg); color: var(--ok-fg); }
	.sources { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
	.sources button { min-height: 44px; padding: 0 16px; border-radius: 22px; border: 1.5px solid var(--rule); background: var(--panel); color: var(--ink); font-weight: 600; cursor: pointer; }
	.sources button:hover { border-color: var(--accent); }
	.sources [aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
	details { border-top: 1px solid var(--rule); padding-block: 6px; }
	summary { color: var(--link); font-weight: 600; cursor: pointer; padding-block: 11px; width: fit-content; }
	.end { margin-top: auto; padding-top: 18px; display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 18px 44px; }
	.on { display: grid; justify-items: center; gap: 4px; }
	.sure { flex: 1 1 280px; color: var(--ink); }
	.sure label { font-size: 1.05rem; font-weight: 400; letter-spacing: 0; color: var(--secondary); }
	output { display: block; font-size: clamp(1.8rem, 2.6vw, 2.7rem); letter-spacing: -0.04em; line-height: 1.15; }
	input { width: 100%; height: 36px; margin: 0; accent-color: var(--accent); cursor: pointer; }
	.evidence { position: relative; display: grid; grid-template-rows: 1fr 1fr; gap: 4px; background: #fff; }
	figure { position: relative; min-height: 220px; }
	figure :global(.picture) { position: absolute; --fx: 0.56; --fy: 0.5; --zoom: 2900px; --ring: clamp(100px, 10vw, 170px); --shade: linear-gradient(90deg, #02162599, #02162500 60%); }
	figcaption { position: absolute; left: 24px; bottom: 18px; margin: 0; color: #fff; font-size: clamp(2.6rem, 5vw, 5.4rem); font-weight: 600; letter-spacing: -0.05em; line-height: 1; text-shadow: 0 2px 22px #021524; }
	.differs { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); padding: 6px 13px; border: 2px solid #c49a3a; border-radius: 7px; background: #fbf2dc; color: #6f4a07; font-weight: 600; }
	@media (max-width: 1000px) {
		.explain { grid-template-columns: minmax(0, 1fr); }
		.main { padding-inline: 16px; }
		.evidence { order: -1; grid-template: 1fr / 1fr 1fr; }
		figure { min-height: 210px; }
		figure :global(.picture) { --zoom: 1700px; --ring: 88px; --fy: 0.42; }
		figcaption { left: 14px; bottom: 12px; }
		.differs { left: 50%; top: 14px; transform: translateX(-50%); }
		.on { width: 100%; }
		.end .pill { width: 100%; }
	}
</style>
