<script lang="ts">
	import Seo from '$lib/components/Seo.svelte';
	import { intersect } from '$lib/actions/intersect';
	import { cubicOut } from 'svelte/easing';
	import { resolve } from '$app/paths';
	import NolAbout from '$lib/components/nol/About.svelte';
	import ExperienceTabs from '$lib/components/ExperienceTabs.svelte';

	function bioAnimation(_node: HTMLElement, { duration }: { duration: number }) {
		return {
			duration,
			css: (t: number) => {
				const eased = cubicOut(Math.ceil(t * 5) / 5);
				return `
					opacity: ${eased};
					transform: translateX(${10 * (1 - eased)}px);
					filter: blur(${4 * (1 - eased)}px);
				`;
			}
		};
	}

	export let data;

	let isBioExpanded = false;
	function toggleBio() {
		isBioExpanded = !isBioExpanded;
	}
</script>

<Seo
	title="About Mohammad Ariffansyah - arpthef"
	description="How Mohammad Ariffansyah got into programming, and the tools behind the work: backend development in Go and TypeScript, with React and Svelte on the front end."
/>

{#if data.theme === 'nol'}
	<NolAbout />
{:else}
	<section class="relative z-10 mx-auto w-full max-w-7xl px-6 py-10 sm:py-12 lg:px-10 lg:py-24">
		<div class="mb-12 flex flex-col gap-4 lg:mb-24">
			<h1 class="font-display plates text-ink text-7xl leading-[0.95] lg:text-9xl">
				About<br /><span class="judul-komik">Me</span>
			</h1>
		</div>

		<div class="grid grid-cols-1 gap-12 lg:gap-20 xl:grid-cols-2">
			<div class="flex flex-col gap-10">
				<div class="flex flex-col gap-6" use:intersect>
					<p
						class="kotak-narasi w-fit max-w-xl -rotate-1 text-lg leading-relaxed font-medium md:text-xl"
					>
						I am an undergraduate student primarily focused on <span
							class="bg-pop text-on-pop box-decoration-clone px-1">backend development</span
						>, building the invisible engines that power the web.
					</p>

					<div class="text-ink-muted flex flex-col gap-6 leading-relaxed">
						<p>
							My journey began in elementary school, but it wasn't until my final year of high
							school that I realized programming was my calling. Inspired by my brother and the
							online tech community, I dove deep into the world of computing.
						</p>

						{#if isBioExpanded}
							<div
								in:bioAnimation={{ duration: 400 }}
								out:bioAnimation={{ duration: 400 }}
								class="komik bg-card flex flex-col gap-6 rounded-md p-6"
							>
								<p>
									In high school, I reached the provincial level of the National Science Olympiad
									(IT Division). A technical hurdle involving a missing IDE cost me a spot at
									Nationals, but it taught me the most valuable lesson in software: <strong
										>adaptability is everything.</strong
									>
								</p>
								<p>
									Since then, I've moved into languages like Go and TypeScript, working with React
									and Svelte to bridge the gap between technical complexity and user-friendly
									design.
								</p>
							</div>
						{/if}

						<button
							on:click={toggleBio}
							class="tekan bg-card text-ink hover:bg-pop hover:text-on-pop w-fit rounded-md px-3 py-1.5 text-[11px] font-bold tracking-[0.2em] uppercase"
						>
							{isBioExpanded ? '[-] Read Less' : '[+] Read Full Story'}
						</button>
					</div>
				</div>

				<a
					href="{resolve('/')}#contact"
					class="tekan bg-cta font-display text-cta-ink hover:bg-ink hover:text-surface w-fit rounded-md px-5 py-2 text-2xl [text-shadow:none]"
				>
					Get in touch
				</a>
			</div>

			<div use:intersect>
				<ExperienceTabs experiences={data.experiences} class="grid gap-8" />
			</div>
		</div>
	</section>
{/if}
