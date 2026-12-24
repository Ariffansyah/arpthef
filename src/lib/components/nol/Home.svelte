<script lang="ts">
	import './nol.css';
	import { resolve } from '$app/paths';
	import { technologies } from '$lib/constant/apps';
	import { socials } from '$lib/constant/contact';
	import type { Experience, Project } from '$lib/server/db';
	import Cut from './Cut.svelte';
	import Hero from './Hero.svelte';
	import Rows from './Rows.svelte';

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

<div class="nol">
	<header class="title">
		<div class="stage" aria-hidden="true">
			<div class="slab"></div>
			<div class="ghost f">arpthef</div>
			<Hero />
		</div>
		<div class="lead">
			<p class="job in">Software Engineer • Surabaya, ID</p>
			<h1 aria-label="Mohammad Ariffansyah">
				<Cut text="Mohammad" />
				<Cut text="Ariffansyah" />
			</h1>
			<p class="box in" style="--i: 2">
				{bio} <a href={resolve('/about')}>More about me →</a>
			</p>
			<ul class="facts f">
				{#each facts as fact (fact.label)}<li>{fact.label}</li>{/each}
			</ul>
			<div class="cta">
				<a class="me f pop" style="--i: 5" href={resolve('/assets/cv/cv-en.pdf')} target="_blank"
					>Download CV</a
				>
				<a class="me f pop" style="--i: 6" href={resolve('/projects')}>View Projects</a>
				{#each socials.slice(0, 2) as s, i (s.name)}
					<a
						class="me f pop"
						style="--i: {7 + i}"
						href={s.url}
						target="_blank"
						rel="noopener noreferrer">{s.name}</a
					>
				{/each}
			</div>
		</div>
		<div class="panel pop" style="--i: 5"><Rows {projects} /></div>
		<div class="panel pop" style="--i: 6"><Rows {highlights} /></div>
		<ul class="tech in" style="--i: 6" aria-label="Tech stack">
			{#each technologies as tech (tech.name)}<li>{tech.name}</li>{/each}
		</ul>
	</header>
</div>
