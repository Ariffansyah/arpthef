<script lang="ts">
	import NolPage from '$lib/components/nol/Page.svelte';
	import { EMAIL, socials } from '$lib/constant/contact';
</script>

<svelte:head>
	<title>Contact - arp</title>
	<meta name="description" content="Get in touch with Mohammad Ariffansyah." />
	<meta name="author" content="Mohammad Ariffansyah" />
	<meta property="og:title" content="Contact - arp" />
	<meta property="og:image" content="https://arpthef.my.id/Logo.webp" />
	<meta property="og:description" content="Get in touch with Mohammad Ariffansyah." />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://arpthef.my.id/contact" />
	<link rel="canonical" href="https://arpthef.my.id/contact" />
</svelte:head>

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
		<div class="soc">
			<a class="me f pop" style="--i: 5" href="mailto:{EMAIL}">{EMAIL}</a>
			{#each socials as s, i (s.name)}
				<a
					class="me f pop"
					style="--i: {6 + i}"
					href={s.url}
					target="_blank"
					rel="noopener noreferrer">{s.name}</a
				>
			{/each}
		</div>
	</div>
</NolPage>
