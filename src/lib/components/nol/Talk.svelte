<script lang="ts">
	import { fade } from 'svelte/transition';
	import { ask } from '$lib/chat';
	import Hero from './Hero.svelte';

	/** The AI chat as a game dialogue: one answer at a time, with replies to pick from and earlier ones to page back to. */
	let { open = $bindable(false) }: { open: boolean } = $props();

	const choices = ['What has arp built?', 'What awards has arp won?', 'Is arp open to work?'];

	/** The answer stays empty until it arrives. The greeting has no question. */
	let turns = $state([{ question: '', answer: 'yo, ask me about arp.', seen: false }]);
	let at = $state(0);
	let input = $state('');
	const turn = $derived(turns[at]);
	const loading = $derived(!turns[turns.length - 1].answer);
	const left = $derived(choices.filter((c) => !turns.some((t) => t.question === c)));

	const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	async function say(question: string) {
		question = question.trim();
		if (!question || loading) return;
		input = '';
		const mine = turns.push({ question, answer: '', seen: false }) - 1;
		at = mine;
		turns[mine].answer = await ask(turns.slice(1).map((t) => t.question));
	}

	const page = (step: number) => (at = Math.max(0, Math.min(turns.length - 1, at + step)));

	/** The arrow keys page too, unless they are moving through text being written. */
	function onkeydown(e: KeyboardEvent) {
		const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
		if (!step || input) return;
		e.preventDefault();
		page(step);
	}

	function close() {
		open = false;
		document.getElementById('chat-toggle')?.focus();
	}

	/** Runs on press, so a text selection dragged out of the box does not count. The toggle closes the chat itself. */
	function onpointerdown(e: PointerEvent) {
		if (!(e.target as Element).closest('#arp-chat, #chat-toggle')) open = false;
	}

	/** Types a new answer out letter by letter, keeping its markup. A click shows the rest at once. */
	function type(node: HTMLElement) {
		const fresh = !turn.seen;
		turn.seen = true;
		if (!fresh || still()) return;
		const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
		const parts: { text: Text; full: string }[] = [];
		while (walker.nextNode()) {
			const text = walker.currentNode as Text;
			parts.push({ text, full: text.data });
		}
		// Holds the final size, so the box does not grow while the text comes in.
		node.style.minHeight = `${node.offsetHeight}px`;
		parts.forEach((p) => (p.text.data = ''));

		let part = 0;
		const timer = setInterval(() => {
			while (parts[part] && parts[part].text.length === parts[part].full.length) part++;
			if (!parts[part]) return finish();
			const { text, full } = parts[part];
			text.data = full.slice(0, text.length + 2);
		}, 24);
		function finish() {
			clearInterval(timer);
			parts.forEach((p) => (p.text.data = p.full));
		}
		const box = node.closest('.box')!;
		box.addEventListener('click', finish);
		return {
			destroy() {
				finish();
				box.removeEventListener('click', finish);
			}
		};
	}

	/** Not on touch screens, where it would raise the keyboard over the scene. */
	function focus(node: HTMLInputElement) {
		if (matchMedia('(pointer: fine)').matches) node.focus();
	}
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && open && close()} {onpointerdown} />

{#if open}
	<div
		id="arp-chat"
		class="talk"
		role="dialog"
		aria-label="Talk to arp AI"
		tabindex="-1"
		{onkeydown}
		out:fade={{ duration: 120 }}
	>
		<div class="portrait" aria-hidden="true">
			<div><Hero /></div>
		</div>

		{#if !loading && left.length}
			<ul class="choices">
				{#each left as choice, i (choice)}
					<li style="--i: {i}">
						<button type="button" onclick={() => say(choice)}>{choice}</button>
					</li>
				{/each}
			</ul>
		{/if}

		<div class="speech">
			<p class="name">arp AI</p>
			<div class="box">
				{#if turns.length > 1}
					<div class="log">
						<p class="asked">
							{#if turn.question}<span>You</span>{turn.question}{/if}
						</p>
						<div class="pages">
							<button
								type="button"
								onclick={() => page(-1)}
								disabled={at === 0}
								aria-label="Previous answer"
							>
								<i class="fa-solid fa-caret-left" aria-hidden="true"></i>
							</button>
							<span>{at + 1}/{turns.length}</span>
							<button
								type="button"
								onclick={() => page(1)}
								disabled={at === turns.length - 1}
								aria-label="Next answer"
							>
								<i class="fa-solid fa-caret-right" aria-hidden="true"></i>
							</button>
						</div>
					</div>
				{/if}
				{#if !turn.answer}
					<p class="dots" role="status" aria-label="Thinking"><i></i><i></i><i></i></p>
				{:else}
					{#key at}
						<!-- Rendered on the server by $lib/markdown, which escapes raw HTML. -->
						<!-- eslint-disable-next-line svelte/no-at-html-tags -->
						<div class="line" use:type>{@html turn.answer}</div>
					{/key}
				{/if}
				<form
					onsubmit={(e) => {
						e.preventDefault();
						say(input);
					}}
				>
					<input
						bind:value={input}
						use:focus
						placeholder="Say something else…"
						aria-label="Message"
						maxlength="2000"
					/>
					<button type="submit" disabled={loading || !input.trim()}>Say</button>
				</form>
			</div>
			<button type="button" class="close" onclick={close} aria-label="Close chat">
				<i class="fa-solid fa-xmark" aria-hidden="true"></i>
			</button>
		</div>
		<!-- The whole line at once, since the visible one arrives in pieces. -->
		<div class="sr-only" aria-live="polite">
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{#if turn.question}{@html turn.answer}{/if}
		</div>
	</div>
{/if}

<style>
	.talk {
		--k: var(--surface);
		--snap: cubic-bezier(0.2, 1.5, 0.4, 1);
		--face: clamp(230px, 21vw, 380px);
		--line: drop-shadow(3px 0 #fff) drop-shadow(-3px 0 #fff) drop-shadow(0 3px #fff)
			drop-shadow(0 -3px #fff);
		position: fixed;
		z-index: 40;
		inset: auto 0 0;
		display: grid;
		justify-items: end;
		gap: 26px;
		padding: 16vh 4vw 5vh;
		background: linear-gradient(
			transparent,
			color-mix(in srgb, var(--surface) 85%, transparent) 60%
		);
		color: #fff;
		text-shadow: none;
		pointer-events: none;
	}
	.talk > * {
		pointer-events: auto;
	}

	/* portrait */
	.portrait {
		position: absolute;
		bottom: 5vh;
		left: 3vw;
		width: var(--face);
		aspect-ratio: 5 / 6;
		filter: var(--line) drop-shadow(-9px 9px var(--shadow));
		animation: from-left 0.35s var(--snap) backwards;
	}
	.portrait div {
		position: relative;
		height: 100%;
		overflow: hidden;
		background: repeating-linear-gradient(114deg, var(--cta) 0 34px, var(--cta-stripe) 34px 68px);
		clip-path: polygon(9% 4%, 100% 0, 92% 97%, 0 100%);
	}
	.portrait :global(canvas) {
		position: absolute;
		top: 7%;
		left: 50%;
		height: 125%;
		max-width: none;
		translate: -50.5%;
	}

	/* choices */
	.choices {
		display: grid;
		justify-items: end;
		gap: 10px;
	}
	.choices li {
		margin-right: calc(var(--i) * 22px);
		filter: var(--line);
		animation: from-right 0.3s var(--snap) calc(var(--i) * 70ms + 180ms) backwards;
	}
	.choices button {
		padding: 9px 38px 11px 30px;
		background: var(--k);
		font: 800 clamp(1.2rem, 1.7vw, 1.75rem) / 1.1 var(--display);
		text-align: left;
		text-transform: uppercase;
		clip-path: polygon(0 12%, 100% 0, 97% 100%, 2.5% 88%);
		transition: translate 0.14s var(--snap);
	}
	.choices button:is(:hover, :focus-visible) {
		background: var(--cta);
		color: var(--cta-ink);
		translate: -16px 0;
	}

	/* speech */
	.speech {
		position: relative;
		width: calc(100% - var(--face) * 0.9);
		filter: var(--line) drop-shadow(9px 9px var(--cta));
		animation: from-right 0.35s var(--snap) 60ms backwards;
	}
	.name {
		position: absolute;
		z-index: 1;
		top: -20px;
		left: 34px;
		padding: 3px 24px 6px;
		background: #fff;
		color: var(--k);
		font: 800 clamp(1.5rem, 2.1vw, 2.2rem) / 1.1 var(--display);
		text-transform: uppercase;
		clip-path: polygon(0 10%, 98% 0, 100% 90%, 3% 100%);
		rotate: -4deg;
	}
	.box {
		min-height: 190px;
		padding: 44px 74px 30px 78px;
		background: var(--k);
		clip-path: polygon(
			34px 18px,
			100% 0,
			calc(100% - 22px) 100%,
			46px calc(100% - 10px),
			43px 66%,
			0 60%,
			39px 46%
		);
	}
	.log {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 8px;
	}
	.pages {
		flex: none;
		display: flex;
		align-items: center;
		gap: 8px;
		font: 800 1.3rem/1 var(--display);
	}
	.pages button {
		width: 44px;
		height: 40px;
		background: var(--cta);
		color: var(--cta-ink);
		clip-path: polygon(7px 0, 100% 0, calc(100% - 7px) 100%, 0 100%);
	}
	.pages button:disabled {
		background: var(--off);
		color: var(--ink-faint);
	}
	.pages button:not(:disabled):is(:hover, :focus-visible) {
		background: #fff;
	}
	.asked {
		color: var(--ink-faint);
		font-size: 1rem;
		overflow-wrap: anywhere;
	}
	.asked span {
		margin-right: 10px;
		padding: 1px 9px 2px;
		background: var(--shadow);
		color: var(--on-shadow);
		font: 800 1rem/1.2 var(--display);
		text-transform: uppercase;
	}
	.line {
		max-height: 32vh;
		overflow-y: auto;
		font:
			500 clamp(1.1rem, 1.45vw, 1.5rem) / 1.5 Barlow,
			sans-serif;
		overflow-wrap: anywhere;
		scrollbar-color: var(--cta) transparent;
		scrollbar-width: thin;
	}
	.line :global(p + *),
	.line :global(ul + *) {
		margin-top: 0.5em;
	}
	.line :global(ul) {
		padding-left: 1.2em;
		list-style: square;
	}
	.line :global(li::marker) {
		color: var(--cta);
	}
	.line :global(strong) {
		color: var(--cta);
	}
	.line :global(a) {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.dots {
		display: flex;
		gap: 10px;
		padding: 10px 0;
	}
	.dots i {
		width: 13px;
		height: 13px;
		background: var(--cta);
		animation: hop 0.8s steps(2) infinite;
	}
	.dots i:nth-child(2) {
		animation-delay: 0.13s;
	}
	.dots i:nth-child(3) {
		animation-delay: 0.26s;
	}
	form {
		display: flex;
		gap: 10px;
		margin-top: 18px;
	}
	input {
		flex: 1;
		min-width: 0;
		max-width: 520px;
		height: 46px;
		padding: 0 16px;
		border: 3px solid #fff;
		background: #fff;
		color: var(--k);
		font-size: 1rem;
		font-weight: 600;
		transform: skewX(-10deg);
	}
	input::placeholder {
		color: var(--hint);
	}
	input:focus {
		border-color: var(--cta);
		outline: 3px solid var(--k);
	}
	form button {
		height: 46px;
		padding: 0 22px;
		background: var(--cta);
		color: var(--cta-ink);
		font: 800 1.3rem/1 var(--display);
		text-transform: uppercase;
		clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
	}
	form button:disabled {
		background: var(--off);
		color: var(--ink-faint);
	}
	form button:not(:disabled):is(:hover, :focus-visible) {
		background: #fff;
	}
	.close {
		position: absolute;
		top: -14px;
		right: 34px;
		display: grid;
		place-items: center;
		width: 46px;
		height: 44px;
		background: var(--k);
		font-size: 1.15rem;
		clip-path: polygon(8px 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
	}
	.close:is(:hover, :focus-visible) {
		background: var(--cta);
		color: var(--cta-ink);
	}
	/* Slides in from under the sidebar, clear of its leaning edge. */
	@media (min-width: 1280px) {
		.talk {
			padding-left: calc(var(--side) + 1vw);
		}
		.portrait {
			left: calc(var(--side) - 1vw);
		}
		.speech {
			width: calc(100% - var(--face) * 0.82);
		}
	}
	/* The menu bar floats along the bottom here. */
	@media (max-width: 1279px) {
		.talk {
			padding-bottom: 104px;
		}
		.portrait {
			bottom: 104px;
		}
	}
	/* The portrait stands behind the box instead of beside it. */
	@media (max-width: 767px) {
		.talk {
			--face: 132px;
			gap: 32px;
			padding-inline: 14px;
		}
		.portrait {
			position: static;
			grid-area: 1 / 1;
			place-self: end start;
			margin-bottom: -40px;
		}
		.choices {
			grid-area: 1 / 1;
			align-self: end;
			max-width: calc(100% - 122px);
		}
		.choices li {
			margin-right: calc(var(--i) * 7px);
		}
		.choices button {
			padding: 9px 20px 11px 18px;
		}
		.speech {
			width: 100%;
		}
		.name {
			left: 14px;
		}
		.box {
			min-height: 0;
			padding: 36px 26px 26px 24px;
			clip-path: polygon(0 16px, 100% 0, calc(100% - 9px) 100%, 7px calc(100% - 8px));
		}
	}
	@keyframes from-left {
		from {
			opacity: 0;
			translate: -40vw 0;
		}
	}
	@keyframes from-right {
		from {
			opacity: 0;
			translate: 40vw 0;
		}
	}
	@keyframes hop {
		50% {
			translate: 0 -6px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.talk * {
			animation: none;
			transition: none;
		}
	}
</style>
