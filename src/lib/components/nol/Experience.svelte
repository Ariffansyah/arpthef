<script lang="ts">
	import type { Experience } from '$lib/server/db';
	import Page from './Page.svelte';

	let { experiences }: { experiences: Experience[] } = $props();

	const columns: { label: string; value: Experience['category'] }[][] = [
		[
			{ label: 'Work', value: 'work' },
			{ label: 'Organizations', value: 'organization' }
		],
		[
			{ label: 'Awards', value: 'achievement' },
			{ label: 'Education', value: 'education' }
		]
	];
</script>

<Page title="Experience">
	<div class="record">
		{#each columns as column, c (c)}
			<div>
				{#each column as group, g (group.value)}
					{@const items = experiences.filter((e) => e.category === group.value)}
					{#if items.length}
						<section class="log {group.value} pop" style="--i: {c + g * 2}">
							<h2>{group.label}</h2>
							<ul>
								{#each items as e, i (e.id)}
									{@const [role, subject] = (e.title || e.name).split(' — ')}
									<li>
										<details open={i === 0}>
											<summary>
												<time>{e.date}</time>
												<h3 class="f">{role}</h3>
												{#if e.title}<span class="at">{e.name}</span>{/if}
											</summary>
											{#if subject}<p>{subject}</p>{/if}
											<p>{e.description}</p>
										</details>
									</li>
								{/each}
							</ul>
						</section>
					{/if}
				{/each}
			</div>
		{/each}
	</div>
</Page>
