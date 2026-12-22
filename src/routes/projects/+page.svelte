<script lang="ts">
	export let data;
	import { intersect } from '$lib/actions/intersect';
	import { resolve } from '$app/paths';
	import NolProjects from '$lib/components/nol/Projects.svelte';
</script>

<svelte:head>
	<title>Projects - arp</title>
	<meta name="description" content="Explore some of my projects and works." />
	<meta
		name="keywords"
		content="projects, works, portfolio, arp, arpthef, mohammad, ariffansyah, developer, programmer, backend, frontend, fullstack"
	/>
	<meta name="author" content="mohammad ariffansyah" />
	<meta property="og:title" content="projects - arp" />
	<meta property="og:image" content="https://arpthef.my.id/Logo.webp" />
	<meta property="og:description" content="explore some of my projects and works." />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://arpthef.my.id/projects" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="projects - arp" />
	<meta name="twitter:description" content="explore some of my projects and works." />
	<link rel="canonical" href="https://arpthef.my.id/projects" />
</svelte:head>

{#if data.theme === 'nol'}
	<NolProjects projects={data.projects} />
{:else}
	<section class="relative z-10 mx-auto w-full max-w-7xl px-6 py-10 sm:py-12 lg:px-10 lg:py-24">
		<div class="@container mb-12 flex flex-col gap-4 lg:mb-20" use:intersect>
			<h1 class="font-display plates text-ink text-[length:clamp(3rem,15cqw,9rem)] leading-[0.95]">
				Code &<br /><span class="judul-komik">Contributions</span>
			</h1>
		</div>

		<div class="w-full">
			<div
				class="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 lg:gap-y-16 xl:grid-cols-3"
				role="presentation"
			>
				{#each data.projects as project (project.id)}
					<div class="project-card group flex flex-col gap-6" role="presentation" use:intersect>
						<a
							href={resolve('/projects/[slug]', { slug: project.slug })}
							class="komik bg-card relative aspect-video overflow-hidden rounded-md transition-transform duration-150 group-hover:-translate-y-1 group-hover:-rotate-1 md:aspect-4/3"
						>
							<img
								src={project.images[0] ?? '/assets/placeholder.webp'}
								alt={project.name}
								loading="lazy"
								class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
							/>

							<div
								class="absolute right-3 bottom-3 left-3 flex flex-wrap gap-2 transition-opacity duration-300 group-hover:opacity-100 pointer-fine:opacity-0"
							>
								{#each project.technologies as tech (tech.name)}
									<div class="border-edge-ink bg-card rounded-sm border-2 p-1">
										<img src={tech.icon} alt={tech.name} class="h-4 w-4" title={tech.name} />
									</div>
								{/each}
							</div>
						</a>

						<div class="flex flex-col gap-3">
							<div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
								<h2
									class="font-display text-ink group-hover:text-brand text-3xl wrap-anywhere transition-colors"
								>
									{project.name}
								</h2>
								<span class="text-ink-faint text-[10px] font-bold tracking-widest uppercase"
									>/ Project</span
								>
							</div>

							<p class="text-ink-muted line-clamp-3 text-sm leading-relaxed">
								{project.description}
							</p>

							<a
								href={resolve('/projects/[slug]', { slug: project.slug })}
								class="tekan bg-card text-ink hover:bg-pop hover:text-on-pop mt-2 w-fit rounded-md px-3 py-1.5 text-[11px] font-bold tracking-[0.2em] uppercase"
							>
								View Details
							</a>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div class="mt-12 py-12 text-center lg:mt-24 lg:py-24">
			<a
				href="{resolve('/')}#contact"
				class="balon group bg-card inline-flex items-center gap-4 px-5 py-5 text-left transition-transform hover:-rotate-1 sm:gap-6 sm:px-8 sm:py-6 lg:px-12 lg:py-8"
			>
				<span class="judul-komik font-display text-4xl sm:text-5xl lg:text-7xl"
					>Have a project in mind?</span
				>
				<i
					class="fa-solid fa-arrow-right text-ink text-3xl transition-transform group-hover:translate-x-2 lg:text-5xl"
					aria-hidden="true"
				></i>
			</a>
		</div>
	</section>
{/if}

<style>
	img {
		display: block;
	}
</style>
