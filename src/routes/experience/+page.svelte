<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import NolExperience from '$lib/components/nol/Experience.svelte';

	let { data } = $props();
</script>

<Seo
	title="Experience of Mohammad Ariffansyah - arpthef"
	description="Work, awards, education and organizations of Mohammad Ariffansyah, a software engineer and Informatics Engineering student in Surabaya, Indonesia."
/>

<NolExperience experiences={data.experiences} />
