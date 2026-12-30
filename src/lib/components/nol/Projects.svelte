<script lang="ts">
	import { resolve } from '$app/paths';
	import { intersect } from '$lib/actions/intersect';
	import { thumb } from '$lib/thumb';
	import type { Project } from '$lib/server/db';
	import Page from './Page.svelte';

	let { projects }: { projects: Project[] } = $props();

	/** Backstage order decides the size: one feature, four large cards, and the rest as an index. */
	const [first, large, rest] = $derived([
		projects.slice(0, 1),
		projects.slice(1, 5),
		projects.slice(5)
	]);
</script>

{#snippet title(p: Project)}
	{@const [name, ...sub] = p.name.split(' - ')}
	<h2>
		{name}{#if sub.length}<small>{sub.join(' - ')}</small>{/if}
	</h2>
{/snippet}

{#snippet art(p: Project, loading: 'lazy' | 'eager')}
	<img
		class="art"
		src={thumb(p.images[0], loading === 'eager' ? 1200 : 640)}
		alt=""
		{loading}
		decoding="async"
	/>
{/snippet}

<Page title="Projects">
	{#each first as p (p.id)}
		<a class="feature pop" href={resolve('/projects/[slug]', { slug: p.slug })}>
			{@render art(p, 'eager')}
			<div class="panel">
				{@render title(p)}
				<p>{p.description}</p>
				<ul class="tech">
					{#each p.technologies as tech (tech.name)}<li>{tech.name}</li>{/each}
				</ul>
			</div>
		</a>
	{:else}
		<p class="box">No projects here yet.</p>
	{/each}
	<div class="cards">
		{#each large as p (p.id)}
			<a class="card" href={resolve('/projects/[slug]', { slug: p.slug })}>
				{@render art(p, 'lazy')}
				{@render title(p)}
				<p>{p.description}</p>
			</a>
		{/each}
	</div>
	{#if rest.length}
		<ul class="index" use:intersect>
			{#each rest as p (p.id)}
				<li>
					<a href={resolve('/projects/[slug]', { slug: p.slug })}>
						{@render art(p, 'lazy')}
						<div>
							{@render title(p)}
							<p>{p.description}</p>
						</div>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</Page>
