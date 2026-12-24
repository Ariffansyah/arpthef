<script lang="ts">
	import './nol.css';
	import type { Snippet } from 'svelte';
	import Cut from './Cut.svelte';
	import Hero from './Hero.svelte';

	/** The frame every NOL page shares: a keyboard title, and the character beside the text if asked. */
	let {
		title,
		character = false,
		children
	}: { title: string; character?: boolean; children: Snippet } = $props();
</script>

<section class="nol page" class:beside={character}>
	{#if character}
		<div class="pin" aria-hidden="true">
			<div class="slab"></div>
			<Hero />
		</div>
	{/if}
	<div class="wrap">
		<h1 class="ttl" aria-label={title}><Cut text={title} /></h1>
		{@render children()}
	</div>
</section>
