<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import NolPage from '$lib/components/nol/Page.svelte';
	import { EMAIL, socials } from '$lib/constant/contact';
</script>

<Seo
	title="Contact Mohammad Ariffansyah - arpthef"
	description="Get in touch with Mohammad Ariffansyah, a software engineer in Surabaya, Indonesia, by email, GitHub, LinkedIn, X or Instagram. Open to new opportunities."
/>

<NolPage title="Contact" character>
	<div class="chat">
		<div class="msg pop" style="--i: 1">
			<div class="face" aria-hidden="true">^_^</div>
			<p class="say">Got a project, or just want to say hello?</p>
		</div>
		<div class="msg pop" style="--i: 3">
			<div class="face" aria-hidden="true">^_^</div>
			<p class="say">I'm open to new opportunities. Pick a reply.</p>
		</div>
		<ul class="picks f" aria-label="Ways to reach me">
			<li class="pop" style="--i: 4">
				<a href="mailto:{EMAIL}">
					<i class="fa-solid fa-envelope" aria-hidden="true"></i><b>Email</b><span>{EMAIL}</span>
				</a>
			</li>
			{#each socials as s, i (s.name)}
				<li class="pop" style="--i: {5 + i}">
					<a href={s.url} target="_blank" rel="noopener noreferrer">
						<i class="fa-brands {s.icon}" aria-hidden="true"></i><b>{s.name}</b><span
							>{new URL(s.url).pathname.split('/').findLast(Boolean)}</span
						>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</NolPage>
