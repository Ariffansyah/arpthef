<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { socials } from '$lib/constant/contact';

	const pages = [
		{ name: 'Home', path: '/' },
		{ name: 'About', path: '/about' },
		{ name: 'Experience', path: '/experience' },
		{ name: 'Projects', path: '/projects' },
		{ name: 'Contact', path: '/contact' }
	] as const;
	const at = $derived(pages.findLastIndex((p) => page.url.pathname.startsWith(p.path)));
	const next = $derived(pages[(at + 1) % pages.length]);
</script>

<footer>
	<div class="in">
		<a class="next" href={resolve(next.path)}>
			<span class="tag">To be continued…</span>
			<span class="to">{next.name} <i aria-hidden="true">→</i></span>
		</a>
		<ul>
			<li>
				<a class="cv" href={resolve('/assets/cv/cv-en.pdf')} target="_blank">
					<i class="fa-solid fa-file-arrow-down" aria-hidden="true"></i>Download CV
				</a>
			</li>
			{#each socials as s (s.name)}
				<li>
					<a href={s.url} target="_blank" rel="noopener noreferrer">
						<i class="fa-brands {s.icon}" aria-hidden="true"></i>{s.name}
					</a>
				</li>
			{/each}
		</ul>
		<p>&copy; {new Date().getFullYear()} Mohammad Ariffansyah · Surabaya, ID</p>
	</div>
</footer>

<style>
	footer {
		--cut: clamp(28px, 5vw, 72px);
		position: relative;
		margin-top: calc(var(--cut) * -0.5);
		background: linear-gradient(var(--cta) 50%, var(--surface) 0);
		/* Bleeds past the end, or zoomed screens show a sliver of the backdrop under it. */
		box-shadow: 0 2px 0 var(--surface);
		clip-path: polygon(0 var(--cut), 100% 0, 100% calc(100% + 2px), 0 calc(100% + 2px));
		color: #fff;
		text-shadow: none;
	}
	.in {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 28px 48px;
		padding: calc(var(--cut) + 34px) 4vw 26px;
		background: var(--surface);
		clip-path: polygon(0 calc(var(--cut) + 12px), 100% 12px, 100% 100%, 0 100%);
	}
	.next {
		display: grid;
		justify-items: start;
		width: fit-content;
		font: 800 clamp(3.4rem, 6.4vw, 7rem) / 0.95 var(--display);
		text-transform: uppercase;
		rotate: -3deg;
	}
	.tag {
		z-index: 1;
		padding: 4px 14px;
		background: #fff;
		color: var(--surface);
		font-size: 1.1rem;
		line-height: 1.2;
	}
	.to {
		white-space: nowrap;
		padding: 0.04em 0.2em 0.08em;
		background: var(--cta);
		color: var(--cta-ink);
		clip-path: polygon(0 8%, 98% 0, 100% 90%, 2% 100%);
	}
	.to i {
		display: inline-block;
		font-style: normal;
		transition: translate 0.16s;
	}
	.next:is(:hover, :focus-visible) .to {
		background: #fff;
	}
	.next:is(:hover, :focus-visible) .to i {
		translate: 0.12em 0;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(2, auto);
		gap: 8px 12px;
	}
	ul a {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 44px;
		padding: 0 18px;
		border: 2px solid #fff;
		font: 800 1.2rem/1 var(--display);
		text-transform: uppercase;
		transform: skewX(-10deg);
	}
	li:first-child {
		grid-column: 1 / -1;
	}
	.cv,
	ul a:is(:hover, :focus-visible) {
		border-color: var(--cta);
		background: var(--cta);
		color: var(--cta-ink);
	}
	.cv:is(:hover, :focus-visible) {
		border-color: #fff;
		background: #fff;
	}
	p {
		grid-column: 1 / -1;
		padding-top: 16px;
		border-top: 2px solid var(--edge);
		color: var(--ink-faint);
		font-size: 0.875rem;
	}
	a:focus-visible {
		outline: 3px solid #fff;
		outline-offset: 3px;
	}
	/* Runs under the sidebar, whose edge leans away from the page. */
	@media (min-width: 1280px) {
		footer {
			margin-left: calc(var(--side) * -1);
		}
		.in {
			padding-left: calc(var(--side) + 4vw);
		}
	}
	/* Below this width the menu floats over the bottom of the page. */
	@media (max-width: 1279px) {
		.in {
			padding-bottom: 110px;
		}
	}
	@media (max-width: 767px) {
		.in {
			grid-template-columns: minmax(0, 1fr);
			padding-inline: 5vw;
		}
		ul {
			grid-template-columns: 1fr 1fr;
		}
		ul a {
			padding: 0 12px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.to i {
			transition: none;
		}
	}
</style>
