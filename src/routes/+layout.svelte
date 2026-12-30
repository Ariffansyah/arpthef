<script lang="ts">
	import VerseBackground from '$lib/components/VerseBackground.svelte';
	import NolBackground from '$lib/components/nol/Background.svelte';
	import NolPageWipe from '$lib/components/nol/PageWipe.svelte';
	import NolFooter from '$lib/components/nol/Footer.svelte';
	import NolTalk from '$lib/components/nol/Talk.svelte';
	import NolNav from '$lib/components/nol/Nav.svelte';
	import GroqChat from '$lib/components/GroqChat.svelte';
	import '../app.css';
	import { dev } from '$app/environment';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	import { resolve } from '$app/paths';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { lightboxImage, closeLightbox } from '$lib/lightbox';
	import { ooze, symbioteNavigate } from '$lib/symbiote';
	import { crossfade } from 'svelte/transition';

	// The active pill slides to the next link on twos instead of blinking between them.
	const [send, receive] = crossfade({
		duration: () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 250),
		easing: (t) => Math.ceil(t * 3) / 3
	});

	injectAnalytics({ mode: dev ? 'development' : 'production' });

	let { children, data } = $props();

	// The server sets it on first load; this follows a switch made in backstage.
	$effect(() => {
		document.documentElement.dataset.theme = data.theme;
		document.documentElement.dataset.color = data.color;
	});

	let scrollProgress = $state(0);
	let activeHash = $state('');
	let chatOpen = $state(false);

	function onScroll() {
		const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
		const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
		scrollProgress = scrollHeight > 0 ? Math.min(scrollTop / scrollHeight, 1) : 0;
		// The last section whose top has passed 40% of the viewport is the one being read.
		activeHash =
			page.url.pathname === '/'
				? (navLinks.findLast(
						(l) =>
							l.hash &&
							(document.querySelector(l.hash)?.getBoundingClientRect().top ?? Infinity) <
								window.innerHeight * 0.4
					)?.hash ?? '')
				: '';
	}

	afterNavigate(onScroll);

	// Home is lit only at the top of the home page, before a section takes over.
	const isActive = (l: (typeof navLinks)[number]) =>
		l.hash
			? l.hash === activeHash
			: l.path === '/'
				? page.url.pathname === '/' && !activeHash
				: page.url.pathname.startsWith(l.path);

	// NOL's cut-in replaces the goo, except in reduced motion, where the goo is already a plain fade.
	onNavigate((nav) => {
		if (data.theme !== 'nol' || matchMedia('(prefers-reduced-motion: reduce)').matches)
			return symbioteNavigate(nav);
	});

	$effect(() => {
		window.addEventListener('scroll', onScroll, { passive: true });
		onScroll();
		return () => window.removeEventListener('scroll', onScroll);
	});

	$effect(() => {
		function onKeydown(e: KeyboardEvent) {
			if (e.key === 'Escape') closeLightbox();
		}
		document.addEventListener('keydown', onKeydown);
		return () => document.removeEventListener('keydown', onKeydown);
	});

	// About and Projects have their own pages; Experience and Contact live on the home page.
	const navLinks: {
		name: string;
		path: '/' | '/about' | '/projects' | '/experience' | '/contact';
		hash?: string;
		/** Where NOL sends a link that the comic keeps as a section of its home page. */
		page?: '/experience' | '/contact';
		icon: string;
	}[] = [
		{ name: 'Home', path: '/', icon: 'fa-house' },
		{ name: 'About', path: '/about', icon: 'fa-user' },
		{
			name: 'Experience',
			path: '/',
			hash: '#experience',
			page: '/experience',
			icon: 'fa-briefcase'
		},
		{ name: 'Projects', path: '/projects', icon: 'fa-code' },
		{ name: 'Contact', path: '/', hash: '#contact', page: '/contact', icon: 'fa-paper-plane' }
	];
	const nolLinks = navLinks.map((l) => (l.page ? { ...l, path: l.page, hash: undefined } : l));

	const socialLinks = [
		{ name: 'GitHub', url: 'https://github.com/Ariffansyah', icon: 'fa-github' },
		{ name: 'LinkedIn', url: 'https://linkedin.com/in/arpthef', icon: 'fa-linkedin' },
		{ name: 'X', url: 'https://x.com/nishimiyaa12', icon: 'fa-x-twitter' },
		{ name: 'Instagram', url: 'https://www.instagram.com/_arpchive/', icon: 'fa-instagram' }
	];
</script>

<svelte:head>
	<link rel="icon" href="/logo/{data.logo}.svg" type="image/svg+xml" />
	<link rel="alternate icon" href="/logo/{data.logo}.webp" type="image/webp" />
	{#if data.theme === 'nol'}
		<link
			href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;700;900&family=Barlow+Condensed:wght@600;800&display=swap"
			rel="stylesheet"
		/>
	{:else}
		<link href="https://fonts.googleapis.com/css2?family=Bangers&display=swap" rel="stylesheet" />
	{/if}
</svelte:head>

{#if data.theme === 'nol'}
	<NolPageWipe />
{/if}

<div
	id="app-wrapper"
	class="relative flex min-h-screen flex-col"
	style="--side: clamp(270px, 22vw, 440px)"
>
	<!-- Centred with margins, not translate: app.css's glitch frames overwrite translate on .komik.
	     The wrapper also anchors the chat panel to the dock's right end, where its toggle sits. -->
	<div
		class="dock-wrap pointer-events-none fixed inset-x-0 bottom-4 z-50 mx-auto w-fit
		{data.theme === 'nol' ? 'xl:inset-y-0 xl:right-auto xl:mx-0' : ''}"
	>
		{#if data.theme === 'nol'}
			<NolNav
				links={nolLinks}
				href={(link) => resolve(link.path)}
				{isActive}
				progress={scrollProgress}
				bind:chatOpen
			/>
		{:else}
			<GroqChat bind:open={chatOpen} />
			<nav class="dock komik pointer-events-auto relative isolate rounded-lg" aria-label="Main">
				<div class="flex items-center gap-1 p-1.5 pb-3 md:gap-2">
					<ul class="flex items-center md:gap-1">
						{#each navLinks as link (link.name)}
							<li>
								<a
									class="font-display relative flex h-10 min-w-9 items-center justify-center rounded-md px-1.5 active:translate-y-px md:h-9 md:min-w-9 md:px-3
								{isActive(link) ? 'text-cta-ink' : 'text-ink hover:bg-pop hover:text-on-pop'}"
									style="font-size: calc(1.25rem * var(--display-nav-scale))"
									href="{resolve(link.path)}{link.hash ?? ''}"
									aria-label={link.name}
									aria-current={isActive(link) ? 'location' : undefined}
								>
									<!-- Behind the label via the dock's own stacking context, so a sliding pill never covers a neighbour. -->
									{#if isActive(link)}
										<span
											class="bg-cta border-edge-ink absolute inset-0 -z-10 -rotate-3 rounded-md border-2"
											in:receive={{ key: 'pill' }}
											out:send={{ key: 'pill' }}
										></span>
									{/if}
									<!-- Wrapped: Font Awesome's unlayered CSS beats Tailwind's display utilities on the <i>. -->
									<span class={isActive(link) ? 'hidden' : 'md:hidden'}
										><i class="fa-solid {link.icon} text-sm"></i></span
									>
									<!-- Phones name only the current page, so all five still fit. -->
									<span class={isActive(link) ? '' : 'hidden md:inline'}>{link.name}</span>
								</a>
							</li>
						{/each}
					</ul>
					<span class="bg-edge-ink h-6 w-0.5 -skew-x-12 opacity-40" aria-hidden="true"></span>
					<button
						id="chat-toggle"
						type="button"
						onclick={() => (chatOpen = !chatOpen)}
						aria-expanded={chatOpen}
						aria-controls="arp-chat"
						aria-label={chatOpen ? 'Close chat' : 'Chat with arp AI'}
						class="bot bg-pop text-on-pop border-edge-ink hover:bg-ink hover:text-surface flex h-10 w-10 shrink-0 items-center justify-center rounded-md border-2 active:translate-y-px md:h-9 md:w-9"
					>
						<i class="fa-solid {chatOpen ? 'fa-xmark' : 'fa-robot'}"></i>
					</button>
				</div>
				<div
					class="bg-pop absolute inset-x-2 bottom-1 h-[3px] origin-left transition-transform duration-75 ease-linear"
					style="transform: scaleX({scrollProgress});"
					aria-hidden="true"
				></div>
			</nav>
		{/if}
	</div>

	{#if data.theme === 'nol'}
		<NolTalk bind:open={chatOpen} />
	{/if}

	<main class="relative z-10 flex-1 {data.theme === 'nol' ? 'xl:pl-(--side)' : ''}">
		<div class="min-h-screen">
			{@render children()}
		</div>

		{#if data.theme === 'nol'}
			<NolFooter />
		{:else}
			<!-- pb clears the floating dock. -->
			<footer class="border-edge-ink bg-surface border-t-3 px-6 pt-10 pb-28 lg:px-10">
				<div
					class="mx-auto flex max-w-7xl flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left"
				>
					<div class="flex flex-col items-center gap-3 md:items-start">
						<p class="narasi -rotate-2">To be continued…</p>
						<a class="font-display judul-komik text-5xl" href={resolve('/')}>
							arp<span class="text-pop">.</span>
						</a>
					</div>

					<div class="flex flex-col items-center gap-4 md:items-end">
						<div class="flex flex-wrap justify-center gap-3">
							<a
								href={resolve('/assets/cv/cv-en.pdf')}
								target="_blank"
								class="tekan bg-cta text-cta-ink hover:bg-ink hover:text-surface font-display flex h-10 items-center gap-2 rounded-md px-4 text-xl [text-shadow:none]"
							>
								<i class="fa-solid fa-file-arrow-down text-base"></i> CV
							</a>
							{#each socialLinks as s (s.name)}
								<a
									href={s.url}
									target="_blank"
									class="tekan bg-card text-ink hover:bg-pop hover:text-on-pop flex h-10 w-10 items-center justify-center rounded-md"
									aria-label={s.name}
								>
									<i class="fa-brands {s.icon}"></i>
								</a>
							{/each}
						</div>
						<p class="text-ink-faint text-[10px] font-bold tracking-widest uppercase">
							&copy; {new Date().getFullYear()} Mohammad Ariffansyah · Surabaya, ID
						</p>
					</div>
				</div>
			</footer>
		{/if}
	</main>
</div>

{#if data.theme === 'nol'}
	<div class="pointer-events-none fixed inset-0 z-0"><NolBackground /></div>
{:else}
	<div class="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.95]">
		<VerseBackground />
	</div>

	<div class="halftone pointer-events-none fixed inset-0 z-0" aria-hidden="true"></div>
{/if}

<!-- NOL's own pages put text on solid panels, so their poster stays at full strength. -->
{#if data.theme !== 'nol' || page.url.pathname.startsWith('/backstage')}
	<div class="reading-scrim pointer-events-none fixed inset-0 z-0" aria-hidden="true"></div>
{/if}

{#if $lightboxImage}
	<div
		class="bg-surface/95 fixed inset-0 z-100 flex items-center justify-center p-4 backdrop-blur-xl"
		transition:ooze
		onclick={closeLightbox}
		onkeydown={(e) => e.key === 'Escape' && closeLightbox()}
		role="button"
		tabindex="0"
	>
		<div class="relative flex flex-col items-center gap-6">
			<img
				src={$lightboxImage}
				alt="Enlarged view"
				class="komik max-h-[80vh] max-w-[90vw] rounded-md object-contain"
			/>
			<button
				onclick={closeLightbox}
				class="tekan bg-card text-ink hover:bg-pop hover:text-on-pop rounded-md px-4 py-2 text-[11px] font-bold tracking-[0.2em] uppercase"
			>
				Close [esc]
			</button>
		</div>
	</div>
{/if}

<style>
	/* Ben-Day dots, as on the other comic panels. */
	.dock {
		background:
			radial-gradient(circle, rgb(255 105 105 / 0.18) 1px, transparent 1.5px) 0 0 / 7px 7px,
			var(--surface);
	}
	/* Idles like the old floating button did, on twos. */
	.bot:not([aria-expanded='true']) i {
		animation: bot-idle 5s steps(30) infinite;
	}
	@keyframes bot-idle {
		50% {
			scale: 0.75;
		}
	}
	.reading-scrim {
		background: color-mix(in srgb, var(--surface) 45%, transparent);
	}
	:global(.dark) .reading-scrim {
		background: color-mix(in srgb, var(--surface) 72%, transparent);
	}
	/* The torii's pillars are darker than anything in the comic, so the ink page lifts the paper
	   round its text further. */
	main {
		text-shadow:
			0 0 2px var(--surface),
			0 0 6px var(--surface),
			0 0 14px var(--surface);
	}
	:global(.dark) main {
		text-shadow:
			0 0 2px var(--surface),
			0 0 8px color-mix(in srgb, var(--surface) 75%, transparent);
	}

	/* Washi fibre over the ink print; Ben-Day dots over the comic. */
	.halftone {
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7 .05' numOctaves='3' seed='3'/%3E%3CfeColorMatrix values='0 0 0 0 .08 0 0 0 0 .07 0 0 0 0 .05 1.2 0 0 0 -.55'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)'/%3E%3C/svg%3E");
		opacity: 0.35;
		mix-blend-mode: multiply;
	}
	:global(.dark) .halftone {
		background-image: radial-gradient(
			circle at center,
			var(--edge-strong) 0.9px,
			transparent 1.1px
		);
		background-size: 5px 5px;
		mask-image: radial-gradient(125% 125% at 50% 45%, transparent 28%, black 100%);
		mix-blend-mode: screen;
		opacity: 0.16;
	}

	/* clip, not hidden: hidden turns body into a scroll container and unsticks the bar. */
	:global(html) {
		overflow-x: clip;
		scroll-padding-top: 2rem;
	}
	:global(body) {
		overflow-x: clip;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}

	@media (prefers-reduced-motion: reduce) {
		.bot:not([aria-expanded='true']) i {
			animation: none;
		}
	}
</style>
