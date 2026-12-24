<script lang="ts">
	import './nol.css';
	import { resolve } from '$app/paths';
	import { openLightbox } from '$lib/lightbox';
	import type { Project } from '$lib/server/db';

	let {
		project,
		html,
		gallery,
		host
	}: { project: Project; html: string; gallery: string[]; host: string } = $props();

	const [name, ...sub] = $derived(project.name.split(' - '));
	/** The title is sized so its longest word fits on one line. */
	const longest = $derived(Math.max(...name.split(' ').map((word) => word.length)));
</script>

{#snippet visit()}
	{#if project.visit_link}
		<p class="visit">
			<a class="me f" href={project.visit_link} target="_blank" rel="noopener noreferrer"
				>Visit project</a
			>
			{#if host}<span>{host}</span>{/if}
		</p>
	{/if}
{/snippet}

{#snippet shot(src: string)}
	<button type="button" onclick={() => openLightbox(src)} aria-label="Enlarge screenshot">
		<img class="art" {src} alt="{project.name} screenshot" />
	</button>
{/snippet}

<section class="nol page detail">
	<div class="wrap">
		<header class="cover">
			<div class="shot">
				{#if gallery.length}
					{@render shot(gallery[0])}
				{:else}
					<img class="art" src={project.images[0] ?? '/assets/placeholder.webp'} alt="" />
				{/if}
			</div>
			<div class="bill">
				<a class="back" href={resolve('/projects')}>All projects</a>
				<h1 class="in" style="--len: {longest}">
					<span>{name}</span>
					{#if sub.length}<small>{sub.join(' - ')}</small>{/if}
				</h1>
				<p class="box in" style="--i: 1">{project.description}</p>
				{@render visit()}
				<ul class="tech">
					{#each project.technologies as tech (tech.name)}<li>{tech.name}</li>{/each}
				</ul>
			</div>
		</header>
		{#if html || gallery.length > 1}
			<div class="read">
				{#if html}
					<div>
						<!-- rendered server-side by $lib/markdown, which escapes raw HTML -->
						<!-- eslint-disable-next-line svelte/no-at-html-tags -->
						<article class="markdown prose md:prose-lg">{@html html}</article>
						<!-- repeated so readers don't have to scroll back up -->
						{@render visit()}
					</div>
				{/if}
				{#if gallery.length > 1}
					<aside aria-label="Screenshots">
						{#each gallery.slice(1) as src (src)}{@render shot(src)}{/each}
					</aside>
				{/if}
			</div>
		{/if}
	</div>
</section>
