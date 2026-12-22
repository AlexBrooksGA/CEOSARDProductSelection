<script lang="ts">
	import { onMount } from 'svelte';
	import { lesson } from './links';
	import { drawPoster, posterText, sizes, toJpeg, type Poster } from './poster';
	import { pdf } from './pdf';
	import { prepareSaving, saveFile } from './save';
	import { workbook, type Prompt } from './work.svelte';
	import { frame, patchA, pictures } from './palaw';
	import Bar from './Bar.svelte';
	import Picture from './Picture.svelte';
	let { discover }: { discover: string } = $props();
	const book = workbook();
	let canvas: HTMLCanvasElement;
	let status = $state('');
	let saving = $state(false);
	let failed = $state(false);
	let poster = $derived<Poster>({
		headline: book.answers.headline ?? '',
		lines: (['notice', 'think', 'check'] as const).map((id) => book.answers[id] ?? ''),
		question: book.answers.question ?? '',
		name: book.answers.name ?? '',
		sure: book.choices.sure,
		language: book.choices.language
	});
	let size = $derived(sizes[book.choices.poster]);
	let blank = $derived(!poster.lines.some((text) => text.trim()));
	let timer: ReturnType<typeof setTimeout>;
	let job = 0;
	onMount(prepareSaving);
	$effect(() => {
		const next = $state.snapshot(poster) as Poster, { width, height } = size;
		clearTimeout(timer);
		timer = setTimeout(async () => {
			// Draw away from the page, so a slow older drawing never replaces a newer one.
			const mine = ++job, sheet = document.createElement('canvas'), scale = 980 / width;
			try {
				await drawPoster(sheet, { width: 980, height: Math.round(height * scale) }, next);
				if (mine !== job || !canvas) return;
				canvas.width = sheet.width;
				canvas.height = sheet.height;
				canvas.getContext('2d')!.drawImage(sheet, 0, 0);
				failed = false;
			} catch {
				failed = true;
			}
		}, 60);
		return () => clearTimeout(timer);
	});
	async function save() {
		saving = true;
		status = 'Making your poster…';
		try {
			const sheet = document.createElement('canvas');
			await drawPoster(sheet, size, $state.snapshot(poster) as Poster);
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
			await navigator.clipboard.writeText(posterText(poster));
			status = 'Words copied.';
		} catch {
			status = 'Copying is blocked here. Select your words on the last screen instead.';
		}
	}
	const write = (id: Prompt) => (e: Event & { currentTarget: HTMLInputElement | HTMLTextAreaElement }) => book.write(id, e.currentTarget.value);
</script>

<section class="stage night share">
	<div class="backdrop"><Picture {...frame} focus={patchA} after={pictures[2026]} /></div>
	<Bar step="share" {discover} />
	<div class="frame desk">
		<div class="words">
			<h1 class="huge">Put it on the <em>wall.</em></h1>
			{#if blank}<p class="nudge">Your three sentences go on here too. <a href={lesson('explain')}>Write them first</a></p>{/if}
			<div class="rows">
				<label><span>Headline</span><input id="tf-headline" type="text" maxlength="60" autocomplete="off" placeholder="The forest…" value={book.answers.headline ?? ''} oninput={write('headline')} /></label>
				<label><span>My question</span><input id="tf-question" type="text" maxlength="140" autocomplete="off" placeholder="Who decides…" value={book.answers.question ?? ''} oninput={write('question')} /></label>
				<label><span>First name</span><input id="tf-name" type="text" maxlength="30" autocomplete="off" placeholder="Leave blank if you like" value={book.answers.name ?? ''} oninput={write('name')} /></label>
				<label><span>Size</span><select id="tf-size" bind:value={book.choices.poster} onchange={() => book.saveChoices()}><option value="print">A2 to A4 poster</option><option value="phone">Phone screen</option></select></label>
				<label><span>Printed words</span><select id="tf-language" bind:value={book.choices.language} onchange={() => book.saveChoices()}><option value="en">English</option><option value="es">Español</option><option value="no">Norsk</option></select></label>
			</div>
			<div class="launch">
				<button class="pill" type="button" disabled={saving} onclick={save}>Save my poster</button>
				<p>Nothing is uploaded.<br />You decide who sees it.</p>
			</div>
			<p class="status" role="status">{status}</p>
			<p class="after"><button type="button" class="quiet" onclick={copy}>Copy the words</button><a href={lesson('bergen')}>Next stop, Bergen →</a></p>
		</div>
		<div class="wall">
			<div class="paper" class:phone={book.choices.poster === 'phone'}>
				<div role="img" aria-label={'Your poster. ' + posterText(poster)}><canvas bind:this={canvas} width="980" height={book.choices.poster === 'phone' ? 1742 : 1386}></canvas></div>
				{#if failed}<p class="failed">The poster pictures didn’t load. Check your connection, then change any setting to try again.</p>{/if}
			</div>
		</div>
	</div>
</section>

<style>
	.share { display: grid; grid-template-rows: auto 1fr; }
	.backdrop { position: absolute; inset: 0; opacity: 0.3; }
	.backdrop :global(.picture) { --shade: linear-gradient(90deg, #041d2cd9 20%, #041d2c66); --zoom: 3200px; }
	.desk { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 0.92fr); gap: clamp(24px, 6vw, 120px); align-items: center; padding-block: 6px clamp(28px, 5svh, 56px); }
	h1 { max-width: 4.6em; margin-left: -0.04em; font-size: clamp(3.4rem, min(7.4vw, 15svh), 8rem); }
	.nudge { margin-top: 18px; color: #fff; font-size: 1.1rem; }
	.nudge a { text-decoration: underline; text-underline-offset: 4px; }
	.rows { max-width: 500px; margin-top: clamp(18px, 3svh, 30px); border-bottom: 1px solid #ffffff3d; }
	.rows label { display: grid; grid-template-columns: 9.4em 1fr; align-items: center; border-top: 1px solid #ffffff3d; color: var(--secondary); }
	input, select { width: 100%; min-height: 46px; border: 0; padding: 0 6px; background: none; color: #fff; font-weight: 600; font-size: 1.05rem; text-align: right; text-align-last: right; border-radius: 4px; }
	input::placeholder { color: #b3c8d2; font-weight: 400; opacity: 1; }
	option { background: #041d2c; color: #fff; }
	.launch { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; margin-top: 24px; }
	.launch p { color: var(--secondary); line-height: 1.35; }
	.status { min-height: 1.5em; margin-top: 10px; color: var(--gold); font-weight: 600; }
	.after { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 26px; }
	.wall { display: grid; justify-items: center; }
	.paper { position: relative; transform: rotate(-1.6deg); border: 10px solid #fffdf8; box-shadow: 0 30px 70px #00000080; background: #041d2c; }
	.paper::before { content: ''; position: absolute; z-index: -1; inset: 0 -14px -16px 6px; background: #e4dccb; transform: rotate(4.6deg); }
	canvas { display: block; width: auto; height: min(690px, 78svh); max-width: 100%; object-fit: contain; }
	.paper:not(.phone) canvas { aspect-ratio: 980 / 1386; }
	.phone canvas { aspect-ratio: 980 / 1742; }
	.failed { position: absolute; inset: auto 20px 20px; color: #fff; }
	@media (max-width: 900px) {
		.desk { grid-template-columns: minmax(0, 1fr); }
		.wall { order: -1; padding-top: 10px; }
		canvas { height: auto; width: min(78vw, 380px); }
		.launch .pill { width: 100%; }
		.rows { max-width: none; }
	}
	@media (prefers-reduced-motion: no-preference) {
		.paper { transition: transform 0.25s; }
		.paper:hover { transform: rotate(0deg); }
	}
</style>
