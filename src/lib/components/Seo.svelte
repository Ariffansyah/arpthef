<script lang="ts">
	import { page } from '$app/state';
	import { SITE } from '$lib/constant/site';

	/** What search results and link previews show for a page. */
	let { title, description, image }: { title: string; description: string; image?: string } =
		$props();

	const url = $derived(SITE + page.url.pathname);
	const card = $derived(new URL(image ?? `/logo/${page.data.theme}-card.webp`, SITE).href);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="author" content="Mohammad Ariffansyah" />
	<link rel="canonical" href={url} />
	<meta property="og:site_name" content="arpthef" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={card} />
	<!-- X reads the rest from the og: tags. -->
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
