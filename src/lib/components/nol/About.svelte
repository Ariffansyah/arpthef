<script lang="ts">
	import { resolve } from '$app/paths';
	import { technologies } from '$lib/constant/apps';
	import Page from './Page.svelte';

	const kinds = [
		{ label: 'Languages', value: 'Language' },
		{ label: 'Web', value: 'Web' },
		{ label: 'Tools', value: 'Tool' },
		{ label: 'Games', value: 'Game Engine' },
		{ label: 'Systems', value: 'OS' }
	];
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
	<section class="story">
		<h2 class="label">My story</h2>
		<p>
			My journey began in elementary school, but it wasn't until my final year of high school that I
			realized programming was my calling. Inspired by my brother and the online tech community, I
			dove deep into the world of computing.
		</p>
		<p>
			In high school, I reached the provincial level of the National Science Olympiad (IT Division).
			A technical hurdle involving a missing IDE cost me a spot at Nationals, but it taught me the
			most valuable lesson in software:
		</p>
		<p class="shout f">Adaptability is everything.</p>
		<p>
			Since then, I've moved into languages like Go and TypeScript, working with React and Svelte to
			bridge the gap between technical complexity and user-friendly design.
		</p>
	</section>
	<section class="kit">
		<h2 class="label">Skills</h2>
		<dl>
			{#each kinds as kind (kind.value)}
				<div>
					<dt class="f">{kind.label}</dt>
					<dd>
						<ul class="tech">
							{#each technologies.filter((t) => t.category === kind.value) as tech (tech.name)}
								<li>{tech.name}</li>
							{/each}
						</ul>
					</dd>
				</div>
			{/each}
		</dl>
	</section>
	<div class="cta">
		<a class="me f" href={resolve('/contact')}>Get in touch</a>
		<a class="me f" href={resolve('/assets/cv/cv-en.pdf')} target="_blank">Download CV</a>
	</div>
</Page>
