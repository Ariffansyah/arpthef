<script lang="ts" generics="Link extends { name: string; icon: string }">
	/** The game menu as site navigation: a sidebar on wide screens, a bottom bar on small ones. */
	let {
		links,
		href,
		isActive,
		progress,
		chatOpen = $bindable()
	}: {
		links: Link[];
		href: (link: Link) => string;
		isActive: (link: Link) => boolean;
		progress: number;
		chatOpen: boolean;
	} = $props();

	let list: HTMLUListElement;

	// Arrows step through the items as in the menu; Tab still works as usual.
	function onkeydown(e: KeyboardEvent) {
		const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
		if (!step) return;
		const items = [...list.querySelectorAll('a')];
		const at = items.indexOf(document.activeElement as HTMLAnchorElement);
		if (at < 0) return;
		e.preventDefault();
		items[(at + step + items.length) % items.length].focus();
	}
</script>

<nav class="nav" aria-label="Main">
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<ul bind:this={list} {onkeydown}>
		{#each links as link (link.name)}
			{@const active = isActive(link)}
			<li>
				<a
					href={href(link)}
					class:active
					aria-label={link.name}
					aria-current={active ? 'location' : undefined}
				>
					<span class="icon"><i class="fa-solid {link.icon}"></i></span>
					<span class="word" aria-hidden="true">
						{#each link.name as letter, i (i)}<b style="--n: {i}">{letter}</b>{/each}
					</span>
				</a>
			</li>
		{/each}
	</ul>
	<button
		id="chat-toggle"
		type="button"
		onclick={() => (chatOpen = !chatOpen)}
		aria-expanded={chatOpen}
		aria-controls="arp-chat"
		aria-label={chatOpen ? 'Close chat' : 'Ask AI about arp'}
	>
		<i class="fa-solid {chatOpen ? 'fa-xmark' : 'fa-robot'}"></i>
		<span class="face" aria-hidden="true">{chatOpen ? '^o^' : '^_^'}</span>
		<span class="say" aria-hidden="true">
			<b>{chatOpen ? 'Close' : 'Ask AI'}</b>
			<small>{chatOpen ? 'see you' : 'about arp'}</small>
		</span>
	</button>
	<div class="progress" style="--p: {progress}" aria-hidden="true"></div>
</nav>

<style>
	.nav {
		--snap: cubic-bezier(0.2, 1.5, 0.4, 1);
		position: relative;
		isolation: isolate;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 5px 16px 9px 20px;
		pointer-events: auto;
		color: #fff;
		animation: rise 0.5s var(--snap) 0.5s backwards;
	}
	/* The bar itself leans, so its contents can stay upright. */
	.nav::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -3;
		border: 3px solid #fff;
		background: var(--surface);
		box-shadow: 6px 6px 0 var(--cta);
		transform: skewX(-12deg);
	}
	ul {
		display: flex;
		align-items: center;
	}
	a {
		position: relative;
		isolation: isolate;
		display: flex;
		align-items: center;
		height: 44px;
		padding: 0 15px;
		font: 800 1.55rem/1 var(--display);
		text-transform: uppercase;
		transition:
			translate 0.16s var(--snap),
			scale 0.16s var(--snap);
	}
	a::before,
	a::after {
		content: '';
		position: absolute;
		inset: 2px 0;
		z-index: -1;
		scale: 0 1;
		transform-origin: 0 50%;
		transition: scale 0.16s ease-out;
	}
	a::before {
		background: var(--cta);
		clip-path: polygon(0 16%, 97% 0, 100% 84%, 4% 100%);
	}
	a::after {
		z-index: -2;
		background: var(--shadow);
		clip-path: polygon(3% 0, 100% 14%, 95% 100%, 0 86%);
		translate: 4px 5px;
	}
	a:is(.active, :hover, :focus-visible) {
		color: var(--cta-ink);
	}
	a:is(.active, :hover, :focus-visible)::before,
	a.active::after {
		scale: 1;
	}
	a.active {
		translate: 0 -7px;
		scale: 1.14;
		rotate: -3deg;
	}
	a:active {
		translate: 0 1px;
	}
	.word {
		display: flex;
		align-items: center;
	}
	.word b {
		font-weight: inherit;
	}
	.word b:nth-child(even) {
		font-size: 0.86em;
		rotate: 4deg;
	}
	.word b:nth-child(3n) {
		font-size: 1.12em;
		rotate: -5deg;
	}
	a:is(.active, :hover, :focus-visible) .word b {
		animation: hop 0.32s var(--snap) calc(var(--n) * 22ms);
	}
	.icon {
		display: none;
		font-size: 1rem;
	}
	button {
		display: grid;
		place-items: center;
		width: 44px;
		height: 40px;
		border: 2px solid #fff;
		background: var(--shadow);
		color: var(--on-shadow);
		transform: skewX(-12deg);
		transition: scale 0.16s var(--snap);
	}
	button:is(:hover, [aria-expanded='true']) {
		background: var(--cta);
		color: var(--cta-ink);
		scale: 1.1;
	}
	.progress {
		position: absolute;
		right: 8px;
		bottom: 5px;
		left: 8px;
		height: 3px;
		background: var(--cta);
		transform: scaleX(var(--p));
		transform-origin: 0 50%;
	}
	.face,
	.say {
		display: none;
	}
	:is(a, button):focus-visible {
		outline: 3px solid #fff;
		outline-offset: 3px;
	}
	@keyframes rise {
		from {
			translate: 0 160%;
		}
	}
	@keyframes hop {
		40% {
			translate: 0 -0.28em;
		}
	}
	/* Phones name only the current page, so all five still fit. */
	@media (max-width: 767px) {
		.nav {
			gap: 4px;
			padding: 4px 10px 8px 12px;
		}
		a {
			justify-content: center;
			min-width: 42px;
			padding: 0 9px;
			font-size: 1.3rem;
		}
		a:not(.active) .word,
		a.active .icon {
			display: none;
		}
		a:not(.active) .icon {
			display: block;
		}
	}
	@media (min-width: 1280px) {
		.nav {
			--size: min(calc(var(--side) * 0.19), 10.5vh);
			flex-direction: column;
			align-items: flex-start;
			justify-content: space-between;
			gap: 0;
			width: var(--side);
			height: 100dvh;
			padding: 4vh 0 4vh calc(var(--side) * 0.07);
			animation-name: slide-in;
		}
		.nav::before,
		.nav::after {
			content: '';
			position: absolute;
			inset: 0 6% 0 0;
			z-index: -3;
			border: 0;
			box-shadow: none;
			transform: none;
			clip-path: polygon(0 0, 100% 0, 66% 100%, 0 100%);
		}
		/* Halftone rising from the foot of the panel. */
		.nav::before {
			background:
				linear-gradient(var(--surface) 45%, transparent),
				radial-gradient(var(--main-deep) 2.4px, transparent 3px) 0 0 / 14px 14px,
				var(--surface);
		}
		.nav::after {
			right: calc(6% - 12px);
			z-index: -4;
			background: var(--cta);
		}
		ul {
			flex-direction: column;
			align-items: flex-start;
			gap: 1.4vh;
			margin-block: auto;
			rotate: -7deg;
		}
		li:nth-child(2) {
			margin-left: calc(var(--side) * 0.1);
		}
		li:nth-child(4) {
			margin-left: calc(var(--side) * 0.06);
		}
		a {
			height: auto;
			padding: 0.06em 0.2em;
			font-size: var(--size);
			transform-origin: 0 50%;
		}
		.word b {
			-webkit-text-stroke: 0.1em var(--surface);
			paint-order: stroke fill;
		}
		a:is(:hover, :focus-visible) {
			translate: 10px 0;
		}
		a.active {
			margin-block: 0.08em;
			translate: 4px 0;
			scale: 1.14;
			rotate: 0deg;
		}
		a.active::before,
		a.active::after {
			inset: -0.03em -0.16em;
		}
		a.active::before {
			animation: wobble 0.6s steps(2) infinite;
		}
		a.active::after {
			background: #fff;
			translate: 0.1em 0.12em;
		}
		a:is(.active, :hover, :focus-visible) .word b {
			-webkit-text-stroke: 0;
		}
		a.active .word b:nth-child(even) {
			color: var(--main);
		}
		button {
			--u: calc(var(--side) / 100);
			display: flex;
			align-items: center;
			gap: calc(var(--u) * 2);
			width: auto;
			height: auto;
			border: 0;
			background: none;
			transform: none;
			filter: drop-shadow(3px 0 #fff) drop-shadow(-3px 0 #fff) drop-shadow(0 3px #fff)
				drop-shadow(0 -3px #fff);
		}
		button:is(:hover, [aria-expanded='true']) {
			background: none;
			scale: 1.05;
		}
		button > i {
			display: none;
		}
		.face {
			display: grid;
			place-items: center;
			width: calc(var(--u) * 27);
			height: calc(var(--u) * 22);
			background: var(--surface);
			color: var(--cta);
			font:
				700 calc(var(--u) * 7) / 1 'Fira Code',
				monospace;
			transform: skewX(-10deg) rotate(-5deg);
			animation: nod 2.4s steps(1) infinite;
		}
		.say {
			display: grid;
			justify-items: start;
			padding: calc(var(--u) * 3.5) calc(var(--u) * 7) calc(var(--u) * 4) calc(var(--u) * 11);
			background: var(--cta);
			color: var(--cta-ink);
			font: 800 calc(var(--u) * 12) / 0.95 var(--display);
			text-transform: uppercase;
			clip-path: polygon(0 60%, 11% 40%, 7% 6%, 100% 0, 96% 94%, 8% 100%, 11% 68%);
		}
		.say small {
			font-size: calc(var(--u) * 6);
		}
		button:hover .say {
			background: #fff;
		}
		.progress {
			inset: 0 auto 0 0;
			width: 5px;
			height: auto;
			transform: scaleY(var(--p));
			transform-origin: 50% 0;
		}
	}
	@keyframes nod {
		50% {
			translate: 0 -4px;
		}
	}
	/* A transform, since an endless clip-path animation keeps the page redrawing. */
	@keyframes wobble {
		50% {
			transform: skewX(-5deg) scaleY(0.9);
		}
	}
	@keyframes slide-in {
		from {
			translate: -110% 0;
		}
	}
	:global([data-lite]) a::before,
	:global([data-lite]) .face {
		animation: none !important;
	}
	@media (prefers-reduced-motion: reduce) {
		.nav,
		.face,
		a::before,
		.word b {
			animation: none !important;
		}
		a,
		a::before,
		a::after,
		button {
			transition: none;
		}
	}
</style>
