<script lang="ts">
	/** The poster is the form. Type on it, then save it. */
	import { onMount } from 'svelte';
	import { art, lesson } from './links';
	import { drawPoster, fixed, kinds, makePoster, posterText, sizes, toJpeg } from './poster';
	import { pdf } from './pdf';
	import { certainty } from './replies';
	import { prepareSaving, saveFile } from './save';
	import { workbook, type Prompt } from './work.svelte';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	const stops = ['Webinar', 'Poster exhibition', 'Youth Summit'];
	let of = $derived(book.choices.posterOf ?? (book.answers.asked ? 'own' : 'circles'));
	let kind = $derived(kinds[of]);
	let t = $derived(fixed[book.choices.language]);
	let headline = $derived(book.answers[kind.headline.id] ?? kind.headline.value);
	let status = $state('');
	let saving = $state(false);
	/** Widths of the printed words, so a sentence can start beside them. */
	let leads = $state<Partial<Record<Prompt, number>>>({});
	onMount(prepareSaving);
	const poster = () => makePoster(of, $state.snapshot(book.answers) as Partial<Record<Prompt, string>>, book.choices.language, certainty(book.choices.sure), book.picture?.image);
	async function save() {
		saving = true;
		status = 'Making your poster…';
		try {
			const sheet = document.createElement('canvas');
			await drawPoster(sheet, sizes[book.choices.poster], poster());
			const picture = await toJpeg(sheet);
			const print = book.choices.poster === 'print';
			// A2 paper. It prints on A3 and A4 at the same shape.
			const file = print ? pdf([{ jpeg: new Uint8Array(await picture.arrayBuffer()), width: sheet.width, height: sheet.height }], [420, 594]) : picture;
			const result = await saveFile(print ? 'true-future-poster.pdf' : 'true-future-poster.jpg', file);
			status = result === 'saved' ? 'Poster saved.' : result === 'declined' ? 'Not saved. You can try again.' : 'This page can’t save files here. Take a screenshot, or copy your words.';
		} catch {
			status = 'The poster couldn’t be made. Check your connection and try again.';
		}
		saving = false;
	}
	async function copy() {
		try {
			await navigator.clipboard.writeText(posterText(poster()));
			status = 'Words copied.';
		} catch {
			status = 'Copying is blocked here. Select the words on the poster instead.';
		}
	}
	async function add(e: Event & { currentTarget: HTMLInputElement }) {
		const file = e.currentTarget.files?.[0];
		e.currentTarget.value = '';
		if (!file) return;
		try {
			const image = await createImageBitmap(file), view = document.createElement('canvas');
			// A small copy for the page. The saved poster uses the whole picture.
			const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
			view.width = Math.round(image.width * scale);
			view.height = Math.round(image.height * scale);
			view.getContext('2d')!.drawImage(image, 0, 0, view.width, view.height);
			book.usePicture({ image, url: view.toDataURL('image/jpeg', 0.85) });
			status = '';
		} catch {
			status = 'That picture couldn’t be opened. Try a JPEG or PNG.';
		}
	}
	const crop = (source: string) => {
		const { size, crop: c } = kind.pair!;
		return `background-image:url("${art(source)}");background-size:${(size.width / c.w) * 100}% auto;background-position:${(c.x / (size.width - c.w)) * 100}% ${(c.y / (size.height - c.h)) * 100}%`;
	};
</script>

{#snippet words(id: Prompt, value: string, label: string, hint: string, max: number)}
	<span class="grow" data-words={(book.answers[id] ?? value) || hint}>
		<textarea id={'tf-' + id} rows="1" maxlength={max} autocomplete="off" spellcheck="false" aria-label={label} placeholder={hint} value={book.answers[id] ?? value}
			oninput={(e) => book.write(id, e.currentTarget.value.replace(/\n/g, ' '))}></textarea>
	</span>
{/snippet}

<section class="stage night share">
	<div class="backdrop"><Picture width={1800} height={1200} focus={{ x: 1040, y: 640 }} after={{ src: 'bergen.webp', small: 'bergen-small.webp', alt: '' }} /></div>
	<Bar step="share" {discover} />
	<p class="credit place">Bergen · Sentinel-2, 20 May 2025</p>
	<div class="frame desk">
		<div class="paper" class:phone={book.choices.poster === 'phone'} role="group" aria-label="Your poster. Type on it to change the words.">
			{#if kind.pair}
				<div class="pair" role="img" aria-label={`The same place in ${kind.pair.labels[0]} and in ${kind.pair.labels[1]}`}>
					<span style={crop(kind.pair.before)}><b>{kind.pair.labels[0]}</b></span><span style={crop(kind.pair.after)}><b>{kind.pair.labels[1]}</b></span>
				</div>
			{:else}
				<div class="own" class:filled={book.picture}>
					{#if book.picture}<img src={book.picture.url} alt="Your own" />{:else}<p>{t.stick}</p>{/if}
					<label class="add">{book.picture ? 'Change the picture' : 'Or add one from this device'}<input type="file" accept="image/*" onchange={add} /></label>
				</div>
			{/if}
			<div class="sheet">
				<div class="headline" class:long={headline.length > 26} class:longer={headline.length > 52}>{@render words(kind.headline.id, kind.headline.value, 'Headline', kind.headline.hint, 140)}</div>
				<div class="found">{@render words(kind.found.id, kind.found.value, 'What I found', kind.found.hint, 160)}</div>
				{#each kind.lines as { id, lead, value, hint } (id)}
					<div class="line" style:--lead={(leads[id] ?? 0) + 'px'}><b bind:clientWidth={leads[id]}>{lead ? t[lead] : ''}</b>{@render words(id, value, lead ? fixed.en[lead].replace(':', '') : 'More', hint, 240)}</div>
				{/each}
				{#if book.answers.question?.trim()}<p class="line asked"><b>{t.question}</b> {book.answers.question}</p>{/if}
				<div class="sign">
					<label>{t.by} <input id="tf-name" type="text" maxlength="30" autocomplete="off" aria-label="First name" value={book.answers.name ?? ''} oninput={(e) => book.write('name', e.currentTarget.value)} /></label>
					<label>{t.group} <input class="short" id="tf-group" type="text" maxlength="12" autocomplete="off" aria-label="Class" value={book.answers.group ?? ''} oninput={(e) => book.write('group', e.currentTarget.value)} /></label>
				</div>
			</div>
		</div>
		<div class="side">
			<h1 class="huge">Put it on the wall. Or take it to <em>Bergen.</em></h1>
			<p class="big">Space agency leaders meet there in November 2027. What would you ask them?</p>
			<div class="actions">
				<button class="pill" type="button" disabled={saving} onclick={save}>Save my poster</button>
				<a class="second" href={lesson('bergen')}>Ask a space agency leader →</a>
			</div>
			<p class="status" role="status">{status}</p>
			<div class="options">
				<span>Type on the poster to change it.</span>
				<label>Size <select id="tf-size" bind:value={book.choices.poster} onchange={() => book.saveChoices()}><option value="print">Paper, A2 to A4</option><option value="phone">Phone screen</option></select></label>
				<label>Printed words <select id="tf-language" bind:value={book.choices.language} onchange={() => book.saveChoices()}><option value="en">English</option><option value="es">Español</option><option value="no">Norsk</option></select></label>
				<button type="button" class="quiet" onclick={copy}>Copy the words</button>
			</div>
			<ul class="stops">
				{#each stops as stop (stop)}<li><strong>{stop}</strong><i>○ Date not confirmed</i></li>{/each}
			</ul>
		</div>
	</div>
</section>

<style>
	.share { display: grid; grid-template-rows: auto 1fr; }
	.backdrop { position: absolute; inset: 0; }
	.backdrop :global(.picture) { --fx: 0.74; --fy: 0.5; --over-w: 0.8; --shade: linear-gradient(90deg, #041d2c 34%, #041d2ccc 60%, #041d2c80), linear-gradient(180deg, #021625b3, #02162500 18%); }
	.place { position: absolute; z-index: 1; top: 88px; right: 28px; }
	.desk { position: relative; display: grid; grid-template-columns: minmax(0, 478fr) minmax(0, 896fr); gap: clamp(28px, 6.2vw, 120px); align-items: start; padding-block: clamp(10px, 3.2svh, 32px) clamp(24px, 5svh, 48px); }
	.paper { container-type: inline-size; width: 100%; max-width: min(100%, 81svh * 0.707); justify-self: center; border-radius: 4px; background: #f3eee2; color: #16233f; overflow: hidden; display: grid; }
	/* Sized from the paper's width, so the poster keeps its look at any size. */
	.pair, .own { height: 73.6cqw; }
	.phone .pair, .phone .own { height: 108cqw; }
	.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 0.9cqw; background: #fff; }
	.pair span { position: relative; }
	.pair b { position: absolute; bottom: 2.4cqw; left: 3.4cqw; padding: 0.5cqw 2.1cqw; background: #041d2c; color: #fff; font-weight: 600; font-size: 4.2cqw; line-height: 1.2; }
	.pair span + span b { left: auto; right: 3.4cqw; }
	.own { position: relative; display: grid; place-content: center; justify-items: center; gap: 8px; background: #fffdf8; text-align: center; }
	.own:not(.filled)::before { content: ''; position: absolute; inset: 3.4cqw; border: 2px dashed #c4b99d; pointer-events: none; }
	.own p { color: #4a5468; font-size: 1.1rem; }
	.own img { position: absolute; inset: 0; height: 100%; object-fit: cover; }
	.add { position: relative; display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 22px; color: #0b5d56; font-weight: 600; cursor: pointer; }
	.add:hover { text-decoration: underline; text-underline-offset: 4px; }
	.add:focus-within { outline: 3px solid #0f766e; }
	.filled .add { align-self: end; background: #fffdf8; }
	.filled { place-content: end center; padding-bottom: 14px; }
	.add input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
	.sheet { padding: 5cqw 5.4cqw 5cqw; }
	.grow { display: grid; }
	.grow::after { content: attr(data-words) ' '; visibility: hidden; white-space: pre-wrap; }
	.grow::after, textarea { grid-area: 1 / 1; width: 100%; min-width: 0; padding: 0; overflow-wrap: anywhere; }
	textarea { min-height: 0; border: 0; border-radius: 3px; background: none; color: inherit; font: inherit; letter-spacing: inherit; resize: none; overflow: hidden; }
	.sheet ::placeholder { color: #7d7359; opacity: 1; }
	.sheet textarea:hover, .sheet input:hover { background: #e7dfcc80; }
	.sheet :is(textarea, input):focus-visible { outline: 2px solid #0f766e; outline-offset: 3px; background: #fffdf8; }
	.headline { margin-left: -0.03em; font-weight: 600; font-size: 13.8cqw; line-height: 0.99; letter-spacing: -0.05em; }
	.headline .grow::after, .headline textarea { padding-bottom: 0.14em; }
	.headline.long { font-size: 10.4cqw; }
	.headline.longer { font-size: 7.6cqw; line-height: 1.04; }
	.found { margin-top: 1.2cqw; font-weight: 600; font-size: 4.8cqw; line-height: 1.27; letter-spacing: -0.02em; }
	.line { margin-top: 2cqw; color: #4a5468; font-size: max(3.55cqw, 13px); line-height: 1.42; }
	.line { position: relative; }
	.line b { font-weight: inherit; }
	div.line b { position: absolute; }
	div.line .grow::after, div.line textarea { text-indent: calc(var(--lead) + 0.3em); }
	.sign { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 2.6cqw; color: #4a5468; font: max(2.6cqw, 12px) var(--font-mono); }
	.sign label { display: inline-flex; align-items: end; gap: 6px; max-width: 100%; }
	.sign input { width: 11em; min-width: 0; min-height: 30px; padding: 0 2px; border: 0; border-bottom: 1px solid #4a5468; border-radius: 0; background: none; color: #16233f; font: inherit; }
	.sign .short { width: 5em; }
	.side { display: flex; flex-direction: column; min-height: 100%; padding-top: 18px; }
	.share h1 { text-wrap: wrap; max-width: 8.1em; margin-left: -0.05em; font-size: clamp(3.1rem, min(6.4vw, 12.2svh), 8.4rem); line-height: 0.98; }
	.big { max-width: 25em; margin-top: clamp(18px, 3.4svh, 34px); font-size: clamp(1.2rem, 1.56vw, 1.75rem); line-height: 1.4; }
	.actions { margin-top: clamp(20px, 3.8svh, 38px); }
	.pill { min-height: 64px; }
	.status { min-height: 1.5em; margin-top: 8px; color: var(--gold); font-weight: 600; }
	.options { display: flex; flex-wrap: wrap; align-items: center; gap: 0 26px; margin-top: 4px; color: var(--secondary); }
	.options span { flex-basis: 100%; }
	.options label { white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; }
	select { min-height: 44px; border: 0; padding: 0 4px; background: none; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
	option { background: #041d2c; color: #fff; }
	.stops { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px 20px; margin: auto 0 0; padding: 18px 0 0; border-top: 1px solid #ffffff40; list-style: none; }
	.stops strong { display: block; font-size: clamp(1.15rem, 1.44vw, 1.6rem); line-height: 1.3; letter-spacing: -0.02em; }
	.stops i { color: var(--secondary); font-size: 1.02rem; }
	@media (max-height: 720px) {
		.place { top: 60px; }
	}
	/* Matches the 16px minimum for fields in app.css, so the words still fit their lines. */
	@media (pointer: coarse) {
		.found { font-size: max(4.8cqw, 16px); }
		.line, .sign { font-size: max(3.55cqw, 16px); }
	}
	@media (max-width: 900px) {
		.desk { grid-template-columns: minmax(0, 1fr); gap: 26px; }
		.paper { max-width: 440px; }
		.side { padding: 0; }
		.place { display: none; }
		.stops { grid-template-columns: minmax(0, 1fr); margin-top: 26px; }
	}
</style>
