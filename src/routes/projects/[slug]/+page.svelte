<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { intersect } from '$lib/actions/intersect';
	import { openLightbox } from '$lib/lightbox';
	import NolProject from '$lib/components/nol/Project.svelte';

	export let data;
	$: project = data.project;

	// Social sites don't render SVG previews; without another image the card is used.
	$: seoImage = project.images.find((img) => !img.toLowerCase().endsWith('.svg'));

	$: galleryImages = project.images.filter((img) => !img.toLowerCase().includes('sourcecode'));

	// shown under the button so visitors know where it goes (live site, GitHub, itch.io…)
	$: host = URL.canParse(project.visit_link ?? '')
		? new URL(project.visit_link!).hostname.replace(/^www\./, '')
		: '';
</script>

{#snippet visitButton()}
	<div class="flex flex-wrap items-center gap-x-5 gap-y-2">
		<a
			href={project.visit_link}
			target="_blank"
			rel="noopener noreferrer"
			class="tekan bg-cta text-cta-ink hover:bg-ink hover:text-surface font-display inline-flex items-center gap-3 rounded-md px-5 py-2 text-2xl [text-shadow:none]"
		>
			Visit Project <span aria-hidden="true">↗</span>
		</a>
		{#if host}
			<span class="text-ink-faint text-[10px] font-bold tracking-widest">{host}</span>
		{/if}
	</div>
{/snippet}

<Seo
	title="{project.name} - arpthef"
	description={project.description || `${project.name}, a project by Mohammad Ariffansyah.`}
	image={seoImage}
/>

{#if data.theme === 'nol'}
	<NolProject {project} html={data.html} gallery={galleryImages} {host} />
{:else}
	<section class="relative z-10 mx-auto w-full max-w-6xl px-6 py-10 sm:py-12 lg:px-10 lg:py-24">
		<div id="header" class="mb-12 flex flex-col gap-6 lg:mb-20 lg:gap-10" use:intersect>
			<div class="@container flex flex-col gap-4">
				<h1
					class="font-display plates text-ink text-[length:clamp(3rem,13cqw,9rem)] leading-[0.95] wrap-anywhere"
				>
					{#if project.name.includes(' ')}
						{project.name.split(' ').slice(0, -1).join(' ')}<br />
					{/if}
					<span class="judul-komik">{project.name.split(' ').slice(-1)}</span>
				</h1>
			</div>

			<div class="flex flex-wrap gap-3">
				{#each project.technologies as tech (tech.name)}
					<div
						class="border-edge-ink bg-card flex items-center gap-2 rounded-md border-2 px-3 py-1.5"
					>
						<img src={tech.icon} alt={tech.name} class="h-6 w-6" />
						<span class="text-ink text-[10px] font-bold tracking-widest uppercase">{tech.name}</span
						>
					</div>
				{/each}
			</div>
		</div>

		<div class="flex max-w-3xl flex-col gap-8" use:intersect>
			<p class="text-ink-muted text-lg leading-relaxed font-medium sm:text-xl md:text-2xl">
				{project.description}
			</p>

			{#if project.visit_link}
				{@render visitButton()}
			{/if}
		</div>

		{#if data.html}
			<!-- rendered server-side by $lib/markdown, which escapes raw HTML -->
			<article
				class="markdown prose border-edge md:prose-lg mt-12 max-w-3xl border-t pt-10 lg:mt-20 lg:pt-16"
			>
				{@html data.html}
			</article>

			<!-- repeated after the write-up so readers don't have to scroll back up -->
			{#if project.visit_link}
				<div class="border-edge mt-16 max-w-3xl border-t pt-10">
					{@render visitButton()}
				</div>
			{/if}
		{/if}

		{#if galleryImages.length > 0}
			<div class="border-edge mt-16 border-t pt-10 lg:mt-32 lg:pt-16" use:intersect>
				<div class="mb-12 flex items-baseline justify-between">
					<h2 class="narasi">Gallery</h2>
					<span class="text-ink-faint text-[10px] font-bold uppercase">Click to expand</span>
				</div>

				<div class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
					{#each galleryImages as imgUrl (imgUrl)}
						<button
							type="button"
							class="group komik bg-card overflow-hidden rounded-md"
							on:click={() => openLightbox(imgUrl)}
							aria-label="View screenshot"
						>
							<img
								src={imgUrl}
								alt="{project.name} screenshot"
								loading="lazy"
								class="aspect-video w-full cursor-pointer object-cover transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0 pointer-fine:grayscale"
							/>
						</button>
					{/each}
				</div>
			</div>
		{/if}
	</section>
{/if}

<style>
	:global(body) {
		background: transparent;
	}
</style>
