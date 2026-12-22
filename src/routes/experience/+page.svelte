<script lang="ts">
	import ExperienceTabs from '$lib/components/ExperienceTabs.svelte';
	import NolPage from '$lib/components/nol/Page.svelte';

	let { data } = $props();
</script>

<svelte:head>
	<title>Experience - arp</title>
	<meta
		name="description"
		content="Work, awards, education and organizations of Mohammad Ariffansyah."
	/>
	<meta name="author" content="Mohammad Ariffansyah" />
	<meta property="og:title" content="Experience - arp" />
	<meta property="og:image" content="https://arpthef.my.id/Logo.webp" />
	<meta
		property="og:description"
		content="Work, awards, education and organizations of Mohammad Ariffansyah."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://arpthef.my.id/experience" />
	<link rel="canonical" href="https://arpthef.my.id/experience" />
</svelte:head>

<NolPage title="Experience">
	<ExperienceTabs
		experiences={data.experiences}
		class="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3"
	/>
</NolPage>
