<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Project } from '$lib/server/db';
	import Page from './Page.svelte';

	let { projects }: { projects: Project[] } = $props();
</script>

<Page title="Projects">
	<div class="cards">
		{#each projects as p, i (p.id)}
			{@const [name, ...rest] = p.name.split(' - ')}
			<div class="pop" style="--i: {i % 6}">
				<a class="card" href={resolve('/projects/[slug]', { slug: p.slug })}>
					<img class="art" src={p.images[0] ?? '/assets/placeholder.webp'} alt="" loading="lazy" />
					<div class="about">
						<h2>
							{name}{#if rest.length}<small>{rest.join(' - ')}</small>{/if}
						</h2>
						<p>{p.description}</p>
						{#if i === 0}
							<ul class="tech">
								{#each p.technologies as tech (tech.name)}<li>{tech.name}</li>{/each}
							</ul>
						{/if}
					</div>
				</a>
			</div>
		{/each}
	</div>
</Page>
