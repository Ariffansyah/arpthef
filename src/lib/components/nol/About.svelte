<script lang="ts">
	import { resolve } from '$app/paths';
	import { technologies } from '$lib/constant/apps';
	import Page from './Page.svelte';
</script>

<Page title="About" character>
	<p class="box in" style="--i: 1">
		I am an undergraduate student primarily focused on backend development, building the invisible
		engines that power the web.
	</p>
	<ul class="stat">
		<li class="in" style="--i: 2"><b class="f">Class</b>Software Engineer</li>
		<li class="in" style="--i: 3"><b class="f">Base</b>Surabaya, ID</li>
		<li class="in" style="--i: 4"><b class="f">Weapons</b>TypeScript, Go</li>
	</ul>
	<div class="story in" style="--i: 5">
		<h2>My story</h2>
		<p>
			My journey began in elementary school, but it wasn't until my final year of high school that I
			realized programming was my calling. Inspired by my brother and the online tech community, I
			dove deep into the world of computing.
		</p>
		<p>
			In high school, I reached the provincial level of the National Science Olympiad (IT Division).
			A technical hurdle involving a missing IDE cost me a spot at Nationals, but it taught me the
			most valuable lesson in software: <strong>adaptability is everything.</strong>
		</p>
		<p>
			Since then, I've moved into languages like Go and TypeScript, working with React and Svelte to
			bridge the gap between technical complexity and user-friendly design.
		</p>
	</div>
	<h2 class="label">Skills</h2>
	<ul class="tech in" style="--i: 6" aria-label="Tech stack">
		{#each technologies as tech (tech.name)}<li>{tech.name}</li>{/each}
	</ul>
	<div class="cta">
		<a class="me f" href={resolve('/contact')}>Get in touch</a>
		<a class="me f" href={resolve('/assets/cv/cv-en.pdf')} target="_blank">Download CV</a>
	</div>
</Page>
