<script lang="ts">
	import './nol.css';
	import { resolve } from '$app/paths';
	import { intersect } from '$lib/actions/intersect';
	import { technologies } from '$lib/constant/apps';
	import { socials } from '$lib/constant/contact';
	import type { Experience, Project } from '$lib/server/db';
	import Cut from './Cut.svelte';
	import Hero from './Hero.svelte';
	import Slices from './Slices.svelte';

	let {
		projects,
		highlights,
		facts
	}: {
		projects: Project[];
		highlights: Experience[];
		facts: { label: string }[];
	} = $props();

	const bio =
		"Informatics Engineering student at State University of Surabaya. I build full-stack web apps and backends with TypeScript and Go, and I'm open to new opportunities.";
</script>

<div class="nol home">
	<div class="stage" aria-hidden="true">
		<div class="slab"></div>
		<div class="ghost f">arpthef</div>
		<Hero />
	</div>
	<header class="lead">
		<p class="job in">Software Engineer • Surabaya, ID</p>
		<h1 aria-label="Mohammad Ariffansyah">
			<Cut text="Mohammad" />
			<Cut text="Ariffansyah" />
		</h1>
		<p class="box in" style="--i: 2">
			{bio} <a href={resolve('/about')}>More about me →</a>
		</p>
		<div class="cta">
			<a class="me f pop" style="--i: 4" href={resolve('/assets/cv/cv-en.pdf')} target="_blank"
				>Download CV</a
			>
			<a class="me f pop" style="--i: 5" href={resolve('/projects')}>View Projects</a>
			{#each socials.slice(0, 2) as s, i (s.name)}
				<a
					class="me f pop"
					style="--i: {6 + i}"
					href={s.url}
					target="_blank"
					rel="noopener noreferrer">{s.name}</a
				>
			{/each}
		</div>
		<ul class="tally f">
			{#each facts as fact, i (fact.label)}
				{@const [count, ...what] = fact.label.split(' ')}
				<li class="pop" style="--i: {6 + i}"><b>{count}</b> {what.join(' ')}</li>
			{/each}
		</ul>
	</header>
	{#if projects.length}
		<section class="strip">
			<h2 class="label">Latest projects</h2>
			<Slices {projects} />
		</section>
	{/if}
	<div class="base" use:intersect>
		{#if highlights.length}
			<section class="panel">
				<h2>Highlights</h2>
				<ul>
					{#each highlights as e (e.id)}
						<li class="row">
							<div><b class="f">{e.title.split(' — ')[0]}</b><small>{e.name}</small></div>
							<time>{e.date.split(/ [-–] /).at(-1)}</time>
						</li>
					{/each}
				</ul>
				<a class="more" href={resolve('/experience')}>See all experience</a>
			</section>
		{/if}
		<section>
			<h2 class="label">Tech stack</h2>
			<ul class="tech">
				{#each technologies as tech (tech.name)}<li>{tech.name}</li>{/each}
			</ul>
		</section>
	</div>
</div>
