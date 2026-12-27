<script lang="ts">
	import './nol.css';
	import { tick } from 'svelte';
	import { beforeNavigate, onNavigate } from '$app/navigation';
	import { navigating } from '$app/state';
	import Cut from './Cut.svelte';

	/** Page changes in NOL: shutters close on the old page, name the next one, and open once it is ready. */
	const HOLD = 260;
	const OPEN = 420;

	let phase = $state<'idle' | 'in' | 'out'>('idle');
	let label = $state('');
	let box: HTMLElement;
	let latest = 0;
	let closed: Promise<void> | undefined;

	const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

	/** Resolves when the shutters have really met. A background tab pauses animations, hence the limit. */
	async function shut() {
		await tick();
		const slats = box.querySelector('.slats')?.getAnimations({ subtree: true }) ?? [];
		await Promise.race([Promise.allSettled(slats.map((a) => a.finished)), sleep(1000)]);
	}

	// beforeNavigate stays silent when a click replaces a page still loading, so the name follows this.
	$effect(() => {
		if (navigating.to) label = navigating.to.url.pathname.split('/')[1] || 'home';
	});

	beforeNavigate((nav) => {
		if (
			!nav.to ||
			nav.willUnload ||
			nav.to.url.pathname === nav.from?.url.pathname ||
			matchMedia('(prefers-reduced-motion: reduce)').matches
		)
			return;
		const id = ++latest;
		if (phase !== 'in') {
			phase = 'in';
			closed = shut();
			// The top layer, because the game menu is a modal dialog and would cover a z-index.
			if (!box.matches(':popover-open')) box.showPopover();
		}
		// A failed load opens them too; a replaced one waits for its replacement.
		const open = async () => {
			await closed;
			do await sleep(HOLD);
			while (navigating.to);
			if (id !== latest) return;
			phase = 'out';
			await sleep(OPEN);
			if (id !== latest) return;
			phase = 'idle';
			box?.hidePopover();
		};
		nav.complete.then(open, open);
	});

	// The page swaps only once it is out of sight.
	onNavigate(() => (phase === 'in' ? closed : undefined));
</script>

<div bind:this={box} popover="manual" class="nol load {phase}" aria-hidden="true">
	{#if phase !== 'idle'}
		<div class="slats">
			{#each { length: 7 }, n (n)}<div style="--n: {n}"></div>{/each}
		</div>
		<div class="name f">
			{#key label}<Cut text={label} />{/key}
			<div class="bar"></div>
		</div>
	{/if}
</div>

<style>
	.load {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		overflow: hidden;
		background: none;
	}
	/* Wider than the screen, so the lean never uncovers a corner. */
	.slats {
		position: absolute;
		inset: 0 -16vh;
		display: flex;
		transform: skewX(-14deg);
	}
	.slats div {
		position: relative;
		flex: 1;
	}
	.slats div::before,
	.slats div::after {
		content: '';
		position: absolute;
		inset: 0 -1px;
		background: var(--hot);
		transform-origin: 50% 0;
		animation: shut 0.26s cubic-bezier(0.6, 0, 0.2, 1) calc(var(--n) * 9ms) both;
	}
	/* Above every slat's colour, or the next slat's shows through the slanted seam. */
	.slats div::after {
		z-index: 1;
		inset: 0 -2px;
		background: var(--k);
		animation-delay: calc(var(--n) * 9ms + 60ms);
	}
	.slats div:nth-child(even)::before,
	.slats div:nth-child(even)::after {
		transform-origin: 50% 100%;
	}
	.slats div:nth-child(3n)::before {
		background: var(--shadow);
	}
	.out .slats div::before,
	.out .slats div::after {
		transform-origin: 50% 100%;
		animation-name: unshut;
	}
	.out .slats div:nth-child(even)::before,
	.out .slats div:nth-child(even)::after {
		transform-origin: 50% 0;
	}
	/* The dark layer leaves first this time, so the colour flashes on the way out as well. */
	.out .slats div::after {
		animation-delay: calc(var(--n) * 9ms);
	}
	.out .slats div::before {
		animation-delay: calc(var(--n) * 9ms + 80ms);
	}
	.name {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 0.45em;
		font-size: min(8.5vw, 6.5rem);
		rotate: -5deg;
	}
	.out .name {
		animation: leave 0.18s ease-in both;
	}
	.bar {
		width: 100%;
		height: 10px;
		border: 2px solid #fff;
		background: linear-gradient(var(--hot) 0 0) 0 0 / 35% 100% no-repeat;
		animation: load 0.7s linear infinite;
	}
	@keyframes shut {
		from {
			scale: 1 0;
		}
	}
	@keyframes unshut {
		to {
			scale: 1 0;
		}
	}
	@keyframes leave {
		to {
			opacity: 0;
			translate: 30vw 0;
		}
	}
	@keyframes load {
		from {
			background-position: -54% 0;
		}
		to {
			background-position: 154% 0;
		}
	}
</style>
