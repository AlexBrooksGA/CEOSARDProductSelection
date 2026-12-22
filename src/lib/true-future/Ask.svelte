<script lang="ts">
	/** One blank line. It takes any question about anything. */
	import { goto } from '$app/navigation';
	import { lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	let asked = $derived(book.answers.asked ?? '');
	let area: HTMLTextAreaElement;
	let nudge = $state(false);
	function next(e: Event) {
		e.preventDefault();
		if (asked.trim()) return void goto(lesson('shape'));
		nudge = true;
		area.focus();
	}
</script>

<section class="stage paper blank">
	<Bar step="ask" {discover} />
	<form class="frame" onsubmit={next}>
		<p class="tag">Ask anything</p>
		<h1><label for="tf-asked">What do you want to know?</label></h1>
		<div class="line" class:empty={!asked} class:long={asked.length > 26} class:longer={asked.length > 52} data-words={asked || 'Type it any way you like'}>
			<textarea id="tf-asked" rows="1" maxlength="140" autocomplete="off" spellcheck="false" aria-describedby="tf-asked-hint" placeholder="Type it any way you like" bind:this={area} value={asked}
				oninput={(e) => {
					nudge = false;
					book.ask(e.currentTarget.value.replace(/\n/g, ' '));
				}}
				onkeydown={(e) => {
					if (e.key === 'Enter' && !e.isComposing) next(e);
				}}></textarea>
		</div>
		<p class="hint" id="tf-asked-hint" aria-live="polite">{nudge ? 'Type a question first. Any question.' : 'It doesn’t have to be about satellites. It doesn’t have to sound clever.'}</p>
		<div class="actions">
			<button type="submit" class="pill">Help me shape it →</button>
			<a class="second" href={lesson('examples')}>I’m stuck. Show me some examples</a>
			<p>What you type stays in this browser.</p>
		</div>
	</form>
</section>

<style>
	.blank { display: grid; grid-template-rows: auto 1fr; }
	form { display: flex; flex-direction: column; padding-block: clamp(14px, 5svh, 48px) clamp(26px, 6.6svh, 60px); }
	.blank h1 { text-wrap: wrap; margin: 12px 0 0 -0.03em; font-size: clamp(2.3rem, min(4.62vw, 8.4svh), 5.4rem); line-height: 1.02; }
	/* A hidden copy of the words sets the height, so the line grows as it fills. */
	.line { position: relative; display: grid; margin-top: clamp(34px, 8.6svh, 84px); border-bottom: 6px solid var(--accent); font-weight: 600; font-size: clamp(2.5rem, min(6.5vw, 12svh), 8rem); line-height: 1.1; letter-spacing: -0.05em; }
	.line.long { font-size: clamp(2.2rem, min(5vw, 9.4svh), 6rem); }
	.line.longer { font-size: clamp(1.8rem, min(3.7vw, 7svh), 4.6rem); }
	.line::after { content: attr(data-words) ' '; visibility: hidden; white-space: pre-wrap; }
	.line::after, textarea { grid-area: 1 / 1; width: 100%; min-width: 0; padding: 0 0 0.16em; overflow-wrap: anywhere; }
	textarea { min-height: 0; border: 0; border-radius: 0; background: none; color: var(--ink); font: inherit; letter-spacing: inherit; resize: none; overflow: hidden; caret-color: var(--accent); }
	textarea::placeholder { color: var(--faint); opacity: 1; }
	textarea:focus-visible { outline: none; }
	.line:focus-within { box-shadow: 0 4px 0 var(--gold); }
	/* A resting cursor shows where to type. */
	.empty::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0.18em; width: 6px; background: var(--accent); }
	.empty:focus-within::before { display: none; }
	.empty:not(:focus-within) textarea { text-indent: 0.24em; }
	.hint { margin-top: 28px; font-size: clamp(1.15rem, 1.56vw, 1.75rem); }
	.actions { margin-top: auto; padding-top: 40px; }
	.actions p { margin-left: auto; font-size: clamp(1.02rem, 1.25vw, 1.4rem); }
	.pill { min-height: 64px; }
	@media (max-width: 760px) {
		.blank h1 { font-size: 1.6rem; line-height: 1.3; letter-spacing: -0.03em; }
		.tag { display: none; }
		.line { margin-top: 26px; font-size: 2.7rem; line-height: 1.08; }
		.line.long { font-size: 2.4rem; }
		.line.longer { font-size: 1.9rem; }
		.hint { margin-top: 18px; font-size: 1.1rem; }
		.actions p { width: 100%; text-align: center; }
	}
</style>
