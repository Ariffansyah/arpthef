<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Project } from '$lib/server/db';
	import Page from './Page.svelte';

	let { projects }: { projects: Project[] } = $props();
</script>

<Page title="Projects">
	<div class="cards">
		{#each projects as p, i (p.id)}
			<div class="pop" style="--i: {i % 6}">
				<a class="card" href={resolve('/projects/[slug]', { slug: p.slug })}>
					<img class="art" src={p.images[0] ?? '/assets/placeholder.webp'} alt="" loading="lazy" />
					<h2>{p.name}</h2>
					<p>{p.description}</p>
				</a>
			</div>
		{/each}
	</div>
</Page>
