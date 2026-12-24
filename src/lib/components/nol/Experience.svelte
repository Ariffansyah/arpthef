<script lang="ts">
	import { tick } from 'svelte';
	import type { Experience } from '$lib/server/db';
	import Page from './Page.svelte';

	let { experiences }: { experiences: Experience[] } = $props();

	const kinds: { label: string; value: Experience['category'] }[] = [
		{ label: 'Work', value: 'work' },
		{ label: 'Awards', value: 'achievement' },
		{ label: 'Education', value: 'education' },
		{ label: 'Organizations', value: 'organization' }
	];
	const groups = $derived(
		kinds
			.map((k) => ({ ...k, items: experiences.filter((e) => e.category === k.value) }))
			.filter((g) => g.items.length)
	);
	/** The entry each group shows; until one is picked, its first. */
	let picked: Partial<Record<Experience['category'], number>> = $state({});

	async function pick(row: HTMLElement, e: Experience) {
		picked[e.category] = e.id;
		await tick();
		// In the accordion, the record that just closed above can pull the row off the screen.
		row.scrollIntoView({ block: 'nearest' });
	}
</script>

<Page title="Experience">
	{#each groups as group (group.value)}
		<section class="file {group.value}">
			<h2>{group.label}</h2>
			<!-- One list, two shapes: list and record side by side on wide screens, an accordion on small ones. -->
			<ul style="--n: {group.items.length}">
				{#each group.items as e (e.id)}
					{@const [role, subject] = (e.title || e.name).split(' — ')}
					{@const open = (picked[group.value] ?? group.items[0].id) === e.id}
					<li>
						<h3>
							<button
								type="button"
								aria-expanded={open}
								aria-controls="record-{e.id}"
								onclick={(click) => pick(click.currentTarget, e)}
							>
								<b class="f">{role}</b>
								<time>{e.date}</time>
								{#if e.title}<span>{e.name}</span>{/if}
							</button>
						</h3>
						<div id="record-{e.id}" class="record" hidden={!open}>
							<div class="head">
								<time>{e.date}</time>
								<p class="f">{role}</p>
								{#if e.title}<p class="at">{e.name}</p>{/if}
							</div>
							{#if subject}<p>{subject}</p>{/if}
							<p>{e.description}</p>
						</div>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</Page>
