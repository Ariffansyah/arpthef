<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { technologies } from '$lib/constant/apps';
	import { EMAIL, socials } from '$lib/constant/contact';
	import { SITE } from '$lib/constant/site';
	import { intersect } from '$lib/actions/intersect';
	import NolHome from '$lib/components/nol/Home.svelte';
	import ExperienceTabs from '$lib/components/ExperienceTabs.svelte';
	import { resolve } from '$app/paths';

	let { data } = $props();

	// Already in backstage sort order, so the lowest numbers are what show here.
	const top = (c: string, n: number) =>
		data.experiences.filter((e) => e.category === c).slice(0, n);
	let highlights = $derived([...top('achievement', 2), ...top('work', 1)]);

	let awards = $derived(data.experiences.filter((e) => e.category === 'achievement'));
	let facts = $derived([
		{ label: `${data.projectCount} projects`, icon: 'fa-code', href: resolve('/projects') },
		{ label: `${awards.length} awards`, icon: 'fa-trophy', href: '#experience' },
		{
			label: `${awards.filter((e) => e.title.startsWith('Gold')).length} gold medals`,
			icon: 'fa-medal',
			href: '#experience'
		}
	]);

	// Tells search engines the site's name, and that these profiles are all the same person.
	const profile = {
		'@context': 'https://schema.org',
		'@graph': [
			{ '@type': 'WebSite', name: 'arpthef', url: `${SITE}/` },
			{
				'@type': 'Person',
				name: 'Mohammad Ariffansyah',
				alternateName: ['arp', 'arpthef'],
				url: `${SITE}/`,
				jobTitle: 'Software Engineer',
				affiliation: { '@type': 'CollegeOrUniversity', name: 'State University of Surabaya' },
				address: { '@type': 'PostalAddress', addressLocality: 'Surabaya', addressCountry: 'ID' },
				knowsAbout: technologies.map((t) => t.name),
				sameAs: socials.map((s) => s.url)
			}
		]
	};
</script>

<Seo
	title="Mohammad Ariffansyah (arpthef) - Software Engineer in Surabaya"
	description="Mohammad Ariffansyah (arp) is an Informatics Engineering student at State University of Surabaya who builds full-stack web apps and backends with TypeScript and Go."
/>
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags, no-useless-escape -->
	{@html `<script type="application/ld+json">${JSON.stringify(profile)}<\/script>`}
</svelte:head>

{#if data.theme === 'nol'}
	<NolHome projects={data.projects} {highlights} {facts} />
{:else}
	<section
		class="short:pt-6 relative z-10 mx-auto w-full max-w-[96rem] px-6 py-10 lg:px-10 xl:px-20"
	>
		<!-- One message on the left, proof on the right. short: keeps laptop-height screens clear of the dock. -->
		<div
			id="arpthef"
			class="short:gap-x-12 mb-20 grid min-h-[calc(100svh-9rem)] grid-cols-1 content-center gap-12 lg:mb-32 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-x-16 xl:gap-x-24"
			use:intersect
		>
			<div class="halo short:gap-4 @container flex min-w-0 flex-col items-start gap-5">
				<p class="narasi text-xs max-sm:tracking-wider">Software Engineer • Surabaya, ID</p>
				<h1
					class="font-display plates text-ink short:text-[length:clamp(3rem,15cqw,5.5rem)] text-[length:clamp(3rem,18cqw,7rem)] leading-[0.95]"
				>
					Mohammad<br /><span class="judul-komik">Ariffansyah</span>
				</h1>
				<p
					class="kotak-narasi short:text-xs max-w-lg -rotate-1 text-sm leading-relaxed font-medium"
				>
					Informatics Engineering student at State University of Surabaya. I build full-stack web
					apps and backends with TypeScript and Go, and I'm open to new opportunities.
					<a
						href={resolve('/about')}
						class="font-bold whitespace-nowrap underline underline-offset-4">More about me →</a
					>
				</p>
				<ul class="flex flex-wrap gap-2">
					{#each facts as fact (fact.icon)}
						<li>
							<a
								href={fact.href}
								class="border-edge bg-card text-ink hover:bg-pop hover:text-on-pop flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold"
							>
								<i class="fa-solid {fact.icon}"></i>{fact.label}
							</a>
						</li>
					{/each}
				</ul>
				<div class="flex w-full flex-wrap items-center gap-3">
					<a
						href={resolve('/assets/cv/cv-en.pdf')}
						target="_blank"
						class="tekan bg-cta font-display text-cta-ink hover:bg-ink hover:text-surface flex h-12 w-full items-center justify-center gap-2 rounded-md px-6 text-2xl [text-shadow:none] sm:w-auto"
					>
						<i class="fa-solid fa-file-arrow-down text-lg"></i> Download CV
					</a>
					<a
						href={resolve('/projects')}
						class="tekan bg-card font-display text-ink hover:bg-pop hover:text-on-pop flex h-12 flex-1 items-center justify-center rounded-md px-3 text-xl whitespace-nowrap sm:flex-none sm:px-6 sm:text-2xl"
					>
						View Projects
					</a>
					{#each socials.slice(0, 2) as s (s.name)}
						<a
							href={s.url}
							target="_blank"
							rel="noopener noreferrer"
							class="tekan bg-card text-ink hover:bg-pop hover:text-on-pop flex h-12 w-12 items-center justify-center rounded-md"
							aria-label={s.name}><i class="fa-brands {s.icon} fa-lg"></i></a
						>
					{/each}
				</div>
			</div>

			<div
				class="komik bg-surface/85 short:gap-3 flex min-w-0 flex-col gap-5 rounded-md p-5 sm:p-6"
			>
				<div class="flex flex-col gap-2">
					<div class="flex flex-wrap items-center justify-between gap-3">
						<h2 class="narasi">Latest Projects</h2>
						<a
							href={resolve('/projects')}
							class="tekan bg-card text-ink hover:bg-pop hover:text-on-pop rounded-md px-3 py-2 text-[11px] font-bold tracking-[0.2em] uppercase"
							>All →</a
						>
					</div>
					<ul class="flex flex-col">
						{#each data.projects as project (project.id)}
							<li class="border-edge border-b last:border-b-0">
								<a
									href={resolve('/projects/[slug]', { slug: project.slug })}
									class="group short:py-1.5 flex items-center gap-3 py-2.5"
								>
									<img
										src={project.images[0] ?? '/assets/placeholder.webp'}
										alt=""
										class="border-edge-ink short:w-14 aspect-video w-16 shrink-0 rounded-sm border-2 object-cover sm:w-20"
									/>
									<span
										class="font-display text-ink group-hover:text-brand min-w-0 flex-1 text-xl transition-colors sm:text-2xl"
										>{project.name}</span
									>
									<span class="hidden shrink-0 gap-2 sm:flex">
										{#each project.technologies.slice(0, 3) as tech (tech.name)}
											<img
												src={tech.icon}
												alt={tech.name}
												title={tech.name}
												class="h-4 w-4 dark:brightness-200"
											/>
										{/each}
									</span>
								</a>
							</li>
						{/each}
					</ul>
				</div>

				<div class="border-edge-ink short:pt-3 flex flex-col gap-2 border-t-3 pt-4">
					<div class="flex flex-wrap items-center justify-between gap-3">
						<h2 class="narasi">Highlights</h2>
						<a
							href="#experience"
							class="tekan bg-card text-ink hover:bg-pop hover:text-on-pop rounded-md px-3 py-2 text-[11px] font-bold tracking-[0.2em] uppercase"
							>More ↓</a
						>
					</div>
					<ul class="short:gap-2 flex flex-col gap-3 pt-1">
						{#each highlights as exp (exp.id)}
							{@const award = exp.category === 'achievement'}
							<li class="flex items-start gap-3">
								<span class="text-brand mt-0.5 w-4 shrink-0 text-center">
									<i class="fa-solid {award ? 'fa-trophy' : 'fa-briefcase'}"></i>
								</span>
								<span class="flex min-w-0 flex-1 flex-col">
									<span class="flex items-baseline justify-between gap-3">
										<span class="text-ink line-clamp-1 text-sm font-bold"
											>{award ? exp.title : exp.title.split(' — ')[0]}</span
										>
										<span class="text-ink-faint shrink-0 text-xs"
											>{exp.date.split(/ [-–] /).at(-1)}</span
										>
									</span>
									<span class="text-ink-muted line-clamp-1 text-xs">{exp.name}</span>
								</span>
							</li>
						{/each}
					</ul>
				</div>
			</div>

			<ul class="halo short:gap-1.5 flex flex-wrap gap-2 lg:col-span-2" aria-label="Tech stack">
				{#each technologies as tech (tech.name)}
					<li
						class="border-edge bg-card text-ink flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[10px] font-bold tracking-widest uppercase"
					>
						<img src={tech.icon} alt="" class="h-3.5 w-3.5 dark:brightness-200" />{tech.name}
					</li>
				{/each}
			</ul>
		</div>

		<div id="experience" class="mb-20 lg:mb-32" use:intersect>
			<h2 class="font-display plates text-ink mb-8 text-5xl leading-[0.95] sm:text-6xl lg:text-7xl">
				Experience
			</h2>
			<ExperienceTabs
				experiences={data.experiences}
				class="grid grid-cols-1 gap-6 lg:grid-cols-3"
			/>
		</div>

		<div
			id="projects"
			class="splash komik mb-20 rounded-md p-4 sm:p-6 md:p-8 lg:mb-32"
			use:intersect
		>
			<div class="mb-8 flex flex-wrap items-end justify-between gap-4">
				<h2 class="splash-title font-display text-5xl leading-none 2xl:text-6xl">
					Latest Projects
				</h2>
				<a
					href={resolve('/projects')}
					class="tekan bg-card text-ink hover:bg-pop hover:text-on-pop rounded-md px-4 py-2 text-[11px] font-bold tracking-[0.2em] uppercase"
					>View All →</a
				>
			</div>
			<div class="grid grid-cols-1 gap-6 lg:grid-cols-2" role="presentation">
				{#each data.projects as project (project.id)}
					<a
						href={resolve('/projects/[slug]', { slug: project.slug })}
						class="project-card komik group bg-card flex flex-col overflow-hidden rounded-md transition-transform duration-150 hover:-translate-y-1 hover:-rotate-1 sm:flex-row"
					>
						<div
							class="border-edge-ink relative aspect-video shrink-0 overflow-hidden border-b-3 sm:aspect-auto sm:w-2/5 sm:border-r-3 sm:border-b-0"
						>
							<img
								src={project.images[0]}
								alt=""
								loading="lazy"
								class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
							/>
						</div>
						<div class="flex flex-1 flex-col gap-1.5 p-4">
							<h3 class="font-display text-ink group-hover:text-brand text-2xl transition-colors">
								{project.name}
							</h3>
							<p class="text-ink-muted line-clamp-3 text-sm leading-relaxed">
								{project.description}
							</p>
							{#if project.technologies?.length}
								<div class="mt-auto flex flex-wrap gap-2 pt-2">
									{#each project.technologies as tech (tech.name)}
										<img src={tech.icon} alt={tech.name} title={tech.name} class="h-4 w-4" />
									{/each}
								</div>
							{/if}
						</div>
					</a>
				{/each}
			</div>
		</div>

		<div id="contact" class="grid grid-cols-1 gap-10 lg:gap-16 xl:grid-cols-2" use:intersect>
			<div class="flex flex-col gap-8">
				<h2 class="font-display plates text-ink text-6xl leading-none sm:text-7xl lg:text-8xl">
					Get in<br /><span class="judul-komik">Touch</span>
				</h2>
				<p
					class="kotak-narasi w-fit max-w-xl -rotate-1 text-lg leading-relaxed font-medium md:text-xl"
				>
					Feel free to reach out for inquiries, collaborations, or just to say hello. I am always
					open to <span class="bg-pop text-on-pop box-decoration-clone px-1">new opportunities</span
					> and discussions.
				</p>
				<div class="komik bg-card flex w-fit max-w-full flex-col gap-3 rounded-md p-4 sm:p-6">
					<p class="narasi">Email Me</p>
					<a
						href="mailto:{EMAIL}"
						class="text-ink decoration-brand hover:text-brand text-base font-bold wrap-anywhere underline decoration-2 underline-offset-4 transition-colors sm:text-xl md:text-2xl"
					>
						{EMAIL}
					</a>
				</div>
			</div>

			<div class="flex flex-col gap-8 xl:items-end xl:justify-end">
				<p class="narasi">Social Media</p>
				<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:w-full xl:max-w-md">
					{#each socials as s (s.name)}
						<a
							href={s.url}
							target="_blank"
							rel="noopener noreferrer"
							class="tekan bg-card text-ink hover:bg-pop hover:text-on-pop flex items-center justify-between rounded-md px-4 py-3 text-xs font-bold tracking-widest uppercase"
							aria-label="Visit my {s.name} profile"
						>
							<span>{s.name}</span> <i class="fa-brands {s.icon} text-lg"></i>
						</a>
					{/each}
				</div>
			</div>
		</div>
	</section>
{/if}

<style>
	/* Spider-Man red: web lines spun from the top-right corner over Ben-Day dots. */
	.splash {
		--shadow: #0c1844;
		position: relative;
		isolation: isolate;
		background:
			radial-gradient(circle, rgb(12 24 68 / 0.2) 1.2px, transparent 1.6px) 0 0 / 8px 8px,
			#c80036;
	}
	.splash::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		pointer-events: none;
		background:
			repeating-conic-gradient(
				from 180deg at 100% 0%,
				rgb(12 24 68 / 0.45) 0deg 0.3deg,
				transparent 0.3deg 11deg
			),
			repeating-radial-gradient(
				circle at 100% 0%,
				transparent 0 62px,
				rgb(12 24 68 / 0.45) 62px 64px
			);
		mask-image: radial-gradient(circle at 100% 0%, black, transparent 70%);
	}
	.splash-title {
		color: #fff5e1;
		-webkit-text-stroke: 0.04em #0c1844;
		paint-order: stroke fill;
		text-shadow:
			calc(var(--ca) * -1em) 0 var(--plate-a),
			calc(var(--ca) * 1em) 0 var(--plate-b),
			0.06em 0.06em 0 #0c1844;
	}
	/* Ink theme: shu red with sand raked in rings round the corner stone, no comic web or dots. */
	:global(html:not(.dark)) .splash {
		--shadow: color-mix(in srgb, #15110e 30%, transparent);
		background: #b8141c;
	}
	:global(html:not(.dark)) .splash::before {
		background: repeating-radial-gradient(
			circle at 100% 0%,
			transparent 0 18px,
			rgb(21 17 14 / 0.22) 18px 20px
		);
	}
	:global(html:not(.dark)) .splash-title {
		color: #fbf8f2;
		-webkit-text-stroke: 0;
		text-shadow: 0.05em 0.05em 0 rgb(21 17 14 / 0.45);
	}

	/* No panel, just a feathered wash so small text and icons stay legible over the busy background. */
	.halo {
		position: relative;
		isolation: isolate;
	}
	.halo::before {
		content: '';
		position: absolute;
		inset: -1.5rem;
		z-index: -1;
		pointer-events: none;
		background: color-mix(in srgb, var(--surface) 60%, transparent);
		mask-image:
			linear-gradient(to right, transparent, black 1.5rem, black calc(100% - 1.5rem), transparent),
			linear-gradient(to bottom, transparent, black 1.5rem, black calc(100% - 1.5rem), transparent);
		mask-composite: intersect;
	}

	:global(html) {
		scroll-behavior: smooth;
	}
</style>
