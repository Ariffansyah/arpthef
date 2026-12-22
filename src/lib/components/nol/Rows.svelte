<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Experience, Project } from '$lib/server/db';

	let { projects = [], highlights = [] }: { projects?: Project[]; highlights?: Experience[] } =
		$props();
</script>

{#if projects.length}
	<h2>Latest Projects</h2>
	<div class="p-projects">
		{#each projects as p (p.id)}
			<a class="row" href={resolve('/projects/[slug]', { slug: p.slug })}>
				<img src={p.images[0] ?? '/assets/placeholder.webp'} alt="" /><b class="f">{p.name}</b>
			</a>
		{/each}
	</div>
{/if}
{#if highlights.length}
	<h2>Highlights</h2>
	{#each highlights as e (e.id)}
		<div class="row">
			<div><b class="f">{e.title.split(' — ')[0]}</b><small>{e.name}</small></div>
			<time>{e.date.split(/ [-–] /).at(-1)}</time>
		</div>
	{/each}
{/if}
