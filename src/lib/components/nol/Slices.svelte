<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Project } from '$lib/server/db';

	/** Projects as cut-ins side by side: the one you point at widens. */
	let { projects }: { projects: Project[] } = $props();
</script>

<ul class="slices">
	{#each projects as p (p.id)}
		<li>
			<a href={resolve('/projects/[slug]', { slug: p.slug })}>
				<img src={p.images[0] ?? '/assets/placeholder.webp'} alt="" />
				<b class="f">{p.name.split(' - ')[0]}</b>
			</a>
		</li>
	{/each}
</ul>
