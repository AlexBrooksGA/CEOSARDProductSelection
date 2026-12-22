<script lang="ts">
	import ExternalLink from '../ExternalLink.svelte';
	import { imageUrl, type Observation } from './images';
	import { displayDate } from './timeline';

	let { scene, compact = false }: { scene: Observation; compact?: boolean } = $props();
	let dialog: HTMLDialogElement;
	let enlarged = $state(false);
	let label = $derived([scene.mission, scene.sensor, displayDate(scene.acquired)].join(' · '));
</script>

<figure class:compact class:uncropped={scene.licence.includes('BY-NC-ND')}>
	<button class="enlarge" type="button" aria-label="Enlarge observation of {scene.location}" onclick={() => { enlarged = true; dialog.showModal(); }}>
		<img src={imageUrl(scene.file)} alt={scene.alt} loading={compact ? 'lazy' : 'eager'} decoding="async" />
		<svg viewBox="0 0 24 24" width="30" height="30" stroke="currentColor" fill="none" stroke-width="1.8" aria-hidden="true">
			<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5" />
		</svg>
		<span class="caption">
			<strong>{scene.location}</strong>
			{compact ? scene.representation : label}
		</span>
	</button>
	<figcaption>
		{#if !compact}Sensor example · {scene.representation} · {/if}<ExternalLink href={scene.source}>{scene.credit}</ExternalLink>
	</figcaption>
</figure>

<dialog bind:this={dialog} aria-label="{scene.location} observation" onclose={() => enlarged = false}>
	{#if enlarged}
		<div class="spread">
			<h3>{scene.location}</h3>
			<button type="button" class="button" onclick={() => dialog.close()}>Close</button>
		</div>
		<img class="full" src={imageUrl(scene.file)} alt={scene.alt} loading="lazy" />
		<p><b>{label}</b> · {scene.representation}</p>
		{#if scene.detail}<p class="small">{scene.detail}</p>{/if}
		<p class="small secondary">Illustrative sensor observation · <ExternalLink href={scene.source}>{scene.credit}</ExternalLink>
			{#if scene.termsUrl} · <ExternalLink href={scene.termsUrl}>{scene.licence}</ExternalLink>{/if}
		</p>
	{/if}
</dialog>

<style>
	figure { margin:0; position:relative; display:flex; flex-direction:column; min-height:245px; isolation:isolate; background:#071c2c; color:white; }
	.enlarge { position:static; display:flex; align-items:end; flex:1; color:inherit; background:transparent; border:0; cursor:zoom-in; text-align:left; padding:0; font:inherit; }
	.enlarge:focus-visible { outline:3px solid white; outline-offset:-4px; }
	.enlarge img { position:absolute; z-index:-2; inset:0; width:100%; height:100%; object-fit:cover; }
	.enlarge::after { content:''; position:absolute; inset:0; z-index:-1; background:linear-gradient(transparent 22%,rgba(3,14,24,.16) 42%,rgba(3,14,24,.92) 82%); }
	svg { position:absolute; right:12px; top:12px; padding:4px; border-radius:6px; background:rgba(3,14,24,.76); }
	.caption { display:block; margin:64px 18px 0; font-size:.91rem; }
	strong { display:block; font-size:1.06rem; line-height:1.25; margin-bottom:4px; }
	figcaption { margin:3px 18px 14px; font-size:.8rem; position:relative; }
	figcaption :global(a) { color:white; }
	.compact { min-height:174px; border-radius:8px; overflow:hidden; }
	.compact .caption { font-size:.83rem; margin:50px 12px 0; }
	.compact strong { font-size:.91rem; }
	.compact figcaption { margin:2px 12px 10px; font-size:.78rem; }
	.compact figcaption :global(a) { display:inline-block; min-height:26px; padding-block:4px; }
	.uncropped .enlarge { flex-direction:column; justify-content:center; align-items:stretch; }
	.uncropped .enlarge img { position:static; height:auto; object-fit:contain; max-height:245px; z-index:auto; }
	.uncropped .enlarge::after { display:none; }
	.uncropped .caption { margin-top:10px; }
	dialog { width:min(92vw, max(960px, 105svh), 1600px); max-height:92dvh; padding:18px; background:var(--panel); color:var(--text); border:1px solid var(--line); border-radius:var(--radius-panel); }
	dialog::backdrop { background:rgba(3,10,24,.78); }
	.full { display:block; object-fit:contain; width:100%; max-height:64dvh; margin:12px 0; }
	dialog p + p { margin-top:5px; }
</style>
