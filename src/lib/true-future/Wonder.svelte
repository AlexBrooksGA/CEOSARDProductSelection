<script lang="ts">
	/** The end of every story. Keep a question, write one, look at another picture, or stop. */
	import { goto } from '$app/navigation';
	import { lesson } from './links';
	import { wonders, type WonderStep } from './stories';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { step, discover }: { step: WonderStep; discover: string } = $props();
	const book = workbook();
	let story = $derived(wonders[step]);
	let kept = $derived(book.answers.kept ?? '');
	// Words typed after one story don't follow the student to the next.
	let own = $derived(book.choices.picks.wondered === step ? (book.answers.wondering ?? '') : '');
	const keep = (question: string) => book.write('kept', kept === question ? '' : question);
	function type(text: string) {
		if (book.choices.picks.wondered !== step) book.pick('wondered', step);
		// Typing a question keeps it. Emptying the line lets it go.
		if (text.trim() || kept === own) book.write('kept', text.trim() ? text : '');
		book.write('wondering', text);
	}
	function help(e: MouseEvent) {
		if (!kept.trim()) return;
		e.preventDefault();
		book.ask(kept.trim());
		void goto(lesson('shape'));
	}
</script>

<section class="stage night wonder">
	<div class="backdrop"><Picture width={story.width} height={story.height} focus={story} after={story} eager /></div>
	<Bar {step} {discover} />
	<div class="frame words">
		<h1 class="huge">What’s bugging <em>you</em> now?</h1>
		<ul>
			{#each story.questions as question (question)}
				<li class:kept={kept === question}>
					<button type="button" aria-pressed={kept === question} onclick={() => keep(question)}>
						<span class="question">{question}</span><span class="keep">{#if kept === question}<span aria-hidden="true">✓</span> Keeping this one{:else}Keep it{/if}</span>
					</button>
				</li>
			{/each}
			<li class="own" class:kept={own.trim() && kept === own}>
				<label class="visually-hidden" for="tf-wonder">Something else I’m wondering</label>
				<input id="tf-wonder" type="text" maxlength="120" autocomplete="off" placeholder="Something else…" value={own} oninput={(e) => type(e.currentTarget.value)} />
				{#if own.trim()}
					<button type="button" class="keep" aria-pressed={kept === own} onclick={() => keep(own)}>{#if kept === own}<span aria-hidden="true">✓</span> Keeping this one{:else}Keep it{/if}</button>
				{/if}
			</li>
		</ul>
		<div class="actions">
			<a class="pill" href={lesson('ask')} onclick={help}>Help me ask it →</a>
			<a class="second" href={lesson('pictures')}>Show me another picture</a>
			<p>Done for today? That’s fine too.</p>
		</div>
	</div>
</section>

<style>
	.wonder { display: grid; grid-template-rows: auto 1fr; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --shade: linear-gradient(90deg, #041d2cf0, #041d2cd1 60%, #041d2ca6), linear-gradient(180deg, #021625b3, #02162500 20%); }
	.words { position: relative; display: flex; flex-direction: column; padding-block: clamp(8px, 2.6svh, 30px) clamp(24px, 5.6svh, 52px); }
	.wonder h1 { text-wrap: wrap; margin-left: -0.05em; font-size: clamp(3.1rem, min(7.2vw, 15.6svh), 10rem); line-height: 1; }
	ul { margin: clamp(24px, 6.4svh, 66px) 0 0; padding: 0; list-style: none; border-top: 1px solid #ffffff40; }
	li { border-bottom: 1px solid #ffffff40; }
	li > button:first-child { display: flex; align-items: center; justify-content: space-between; gap: 6px 28px; width: 100%; min-height: clamp(66px, 11svh, 98px); padding: 8px 0; border: 0; background: none; color: #fff; text-align: left; cursor: pointer; }
	.question, input { font-weight: 600; font-size: clamp(1.45rem, 2.7vw, 3.1rem); line-height: 1.12; letter-spacing: -0.035em; }
	.kept .question { color: var(--gold); font-size: clamp(1.7rem, 3.7vw, 4.2rem); letter-spacing: -0.045em; }
	.keep { flex: none; min-height: 44px; display: inline-flex; align-items: center; gap: 6px; padding: 0; border: 0; background: none; color: #fff; font: 600 clamp(1rem, 1.25vw, 1.4rem)/1.2 var(--font-sans); cursor: pointer; }
	li button:hover .keep, .keep:hover { text-decoration: underline; text-underline-offset: 5px; }
	.kept .keep { color: var(--gold); }
	.own { display: flex; align-items: center; gap: 28px; }
	input { flex: 1; min-width: 0; min-height: clamp(66px, 11svh, 98px); padding: 0; border: 0; border-radius: 4px; background: none; color: #fff; }
	input::placeholder { color: #9fb6c2; opacity: 1; font-weight: 500; }
	input:focus-visible { outline: none; box-shadow: 0 3px 0 var(--gold); }
	.own.kept input { color: var(--gold); }
	.actions { margin-top: auto; padding-top: clamp(24px, 5svh, 50px); }
	.actions p { margin-left: auto; font-size: clamp(1.05rem, 1.25vw, 1.4rem); }
	.pill { min-height: 64px; }
	@media (max-width: 760px) {
		.wonder h1 { max-width: 5em; }
		li > button:first-child { flex-direction: column; align-items: start; justify-content: center; }
		li button .keep { min-height: 0; }
		.own { flex-wrap: wrap; gap: 0; }
		input { flex-basis: 100%; }
		.actions p { width: 100%; text-align: center; }
	}
</style>
