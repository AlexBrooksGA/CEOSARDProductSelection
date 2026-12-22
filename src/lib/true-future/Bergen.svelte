<script lang="ts">
	import { lesson } from './links';
	import { workbook } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	const starts = ['Who decides', 'What would happen if', 'Why can’t we see', 'How do you know'];
	const stops = ['Webinar', 'Poster exhibition', 'Youth Summit'];
	let area: HTMLTextAreaElement;
	let question = $derived(book.answers.question ?? '');
	function begin(start: string) {
		const current = starts.find((s) => question.startsWith(s));
		const rest = current ? question.slice(current.length) : question && ' ' + question;
		book.write('question', start + (rest || ' '));
		area.focus();
		requestAnimationFrame(() => area.setSelectionRange(area.value.length, area.value.length));
	}
</script>

<section class="stage night bergen">
	<div class="backdrop">
		<Picture width={1800} height={1200} focus={{ x: 1040, y: 640 }} eager after={{ src: 'bergen.webp', small: 'bergen-small.webp', alt: 'Bergen, Norway, from space. The city fills the land around a harbour between green mountains.' }} />
	</div>
	<Bar step="bergen" {discover} />
	<div class="frame words">
		<p class="tag">Road to Bergen</p>
		<h1>Ask a space agency leader</h1>
		<label class="visually-hidden" for="tf-ask">My question for a space agency leader</label>
		<textarea id="tf-ask" class:long={question.length > 44} class:longer={question.length > 84} rows="3" maxlength="140" spellcheck="false" autocomplete="off" placeholder="Who decides which forests get watched?" bind:this={area} value={question} oninput={(e) => book.write('question', e.currentTarget.value.replace(/\n/g, ' '))}></textarea>
		<div class="starts" role="group" aria-label="Ways to start a question">
			{#each starts as start (start)}
				<button type="button" aria-pressed={question.startsWith(start)} onclick={() => begin(start)}>{start}…</button>
			{/each}
		</div>
		<div class="launch">
			<a class="pill" href={lesson('share')}>Put it on my poster →</a>
			<p>There’s no way to send it in yet.<br />Keep it on your poster for now.</p>
		</div>
	</div>
	<div class="road">
		<ol class="inner">
			{#each stops as stop (stop)}<li><strong>{stop}</strong><i>○ Date not confirmed</i></li>{/each}
			<li class="gold"><strong>2–4 Nov</strong><span>CEOS Plenary, Bergen 2027</span></li>
		</ol>
	</div>
	<p class="credit">Bergen from Sentinel-2 · 20 May 2025</p>
</section>
<section class="paper note">
	<div class="frame">
		<p><strong>What is this?</strong> The Norwegian Space Agency chairs CEOS, the group that coordinates the world’s Earth observation satellites, in 2027. It plans a webinar, a poster exhibition and a Youth Summit for young people.</p>
		<p><strong>This page is a concept.</strong> CEOS and the Norwegian Space Agency haven’t endorsed it. Around 180 students from seven countries joined the 2026 webinars.</p>
		<p class="links"><a href="https://ceos.org/youth/" target="_blank" rel="noreferrer">Visit the CEOS Youth Hub ↗</a><a href={lesson('resources')}>Keep exploring →</a></p>
	</div>
</section>

<style>
	.bergen { display: grid; grid-template-rows: auto 1fr auto; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --fx: 0.68; --fy: 0.4; --zoom: 2100px; --shade: linear-gradient(90deg, #021625e6, #021625bf 42%, #02162500 76%), linear-gradient(180deg, #02162580, #02162500 18%); }
	.words { position: relative; align-self: center; padding-block: 4px 24px; }
	h1 { margin-top: 8px; font-size: clamp(1.4rem, 1.9vw, 2rem); letter-spacing: -0.03em; }
	textarea {
		display: block; width: min(100%, 6.9em); min-height: 0; height: 3.02em; margin: 10px 0 0 -0.04em; padding: 0; border: 0; border-radius: 6px; background: none; color: #fff; resize: none; overflow: auto;
		font-family: inherit; font-weight: 600; letter-spacing: -0.05em; line-height: 0.98; font-size: clamp(2.7rem, min(6.8vw, 13svh), 7.4rem);
	}
	/* A longer question gets smaller type in the same space. */
	textarea.long { width: min(100%, 11em); height: 4.35em; font-size: clamp(2rem, min(4.7vw, 9svh), 5.1rem); }
	textarea.longer { width: min(100%, 15em); height: 5.8em; font-size: clamp(1.7rem, min(3.5vw, 6.8svh), 3.8rem); line-height: 1.02; }
	textarea::placeholder { color: var(--gold); opacity: 1; }
	textarea:focus::placeholder { opacity: 0.45; }
	textarea:focus-visible { outline: none; box-shadow: 0 6px 0 var(--gold); }
	.starts { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 26px; }
	.starts button { min-height: 46px; padding: 0 19px; border-radius: 23px; border: 1.5px solid #ffffff99; background: #041d2c8c; color: #fff; font-weight: 600; font-size: 1.05rem; cursor: pointer; }
	.starts button:hover { border-color: var(--gold); }
	.starts [aria-pressed='true'] { background: var(--gold); border-color: var(--gold); color: #041d2c; }
	.launch { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; margin-top: 26px; }
	.launch p { color: #fff; line-height: 1.35; }
	.road { position: relative; background: linear-gradient(90deg, #041d2c 60%, var(--gold) 0); }
	ol { display: grid; grid-template-columns: 1fr 1fr 1fr 1.42fr; margin: 0 0 0 max(16px, calc((100vw - var(--trim)) / 2)); padding: 0; list-style: none; }
	li { display: grid; align-content: center; gap: 4px; min-height: 124px; padding: 14px 22px; border-left: 1px solid #ffffff2b; background: #041d2c; }
	li strong { font-size: clamp(1.15rem, 1.6vw, 1.6rem); letter-spacing: -0.03em; line-height: 1.15; }
	li i { color: var(--secondary); }
	li.gold { background: var(--gold); color: #041d2c; border: 0; padding-left: clamp(20px, 2.2vw, 36px); font-weight: 600; }
	li.gold strong { font-size: clamp(2.4rem, 3.4vw, 3.5rem); letter-spacing: -0.05em; line-height: 1; }
	.credit { position: absolute; right: 20px; bottom: 134px; font: 0.8rem var(--font-mono); color: #fff; text-shadow: 0 1px 6px #001423; }
	.note { padding-block: 30px; }
	.note .frame { display: grid; grid-template-columns: 1fr 1fr auto; gap: 18px clamp(24px, 4vw, 70px); }
	.note strong { color: var(--ink); }
	.links { display: grid; align-content: start; gap: 8px; }
	@media (max-width: 900px) {
		.backdrop :global(.picture) { --fx: 0.55; --fy: 0.3; --zoom: 1300px; --shade: linear-gradient(180deg, #021625b3, #021625a6 30%, #041d2cf2 80%); }
		textarea { width: 100%; font-size: clamp(2.4rem, 13vw, 5.6rem); }
		textarea.long { height: 5.8em; font-size: clamp(2rem, 9vw, 3.2rem); }
		textarea.longer { height: 7.4em; font-size: clamp(1.6rem, 7vw, 2.4rem); }
		.launch .pill { width: 100%; }
		ol { grid-template-columns: minmax(0, 1fr); margin: 0; }
		li { min-height: 74px; border: 0; border-top: 1px solid #ffffff2b; padding-inline: 16px; }
		li.gold { min-height: 104px; padding-inline: 16px; }
		.credit { display: none; }
		.note .frame { grid-template-columns: minmax(0, 1fr); }
	}
</style>
