<script lang="ts">
	// Code drifting up the page: text, left (%), size (vw), seconds per climb, head start.
	const glyphs: [string, number, number, number, number][] = [
		['{ }', 6, 9, 26, 6],
		['</>', 30, 5, 19, 14],
		[';', 47, 12, 31, 22],
		['01', 66, 6, 22, 3],
		['=>', 86, 7, 28, 17]
	];
</script>

<div class="bg" aria-hidden="true">
	<div class="bands"></div>
	<div class="dots"></div>
	<div class="star"><div><div></div></div></div>
	{#each glyphs as [text, x, size, time, start] (text)}
		<b
			style="left: {x}%; font-size: {size}vw; animation-duration: {time}s; animation-delay: -{start}s"
			>{text}</b
		>
	{/each}
</div>

<style>
	.bg {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: var(--main);
	}
	/* Moves by exactly one repeat of the pattern, so the loop has no seam. Twelve steps a second, like the
	   glyphs below: the browser redraws the page only on a step, not 60 times a second. */
	.bands {
		position: absolute;
		inset: -20% -320px;
		background: repeating-linear-gradient(90deg, var(--main-deep) 0 160px, var(--main) 160px 320px);
		transform: skewX(-24deg);
		will-change: translate;
		animation: slide 14s steps(168) infinite;
	}
	.dots {
		position: absolute;
		inset: 0;
		background: radial-gradient(var(--surface) 1.8px, transparent 2.4px) 0 0 / 14px 14px;
		opacity: 0.55;
		mask: linear-gradient(15deg, #000, transparent 55%);
	}
	/* Three stars, one inside the other. */
	.star,
	.star div {
		position: absolute;
		inset: 13%;
		background: var(--surface);
		clip-path: polygon(
			50% 0,
			61.8% 33.8%,
			97.6% 34.5%,
			69% 56.2%,
			79.4% 90.5%,
			50% 70%,
			20.6% 90.5%,
			31% 56.2%,
			2.4% 34.5%,
			38.2% 33.8%
		);
	}
	.star {
		inset: auto -14vh -22vh auto;
		width: 92vh;
		aspect-ratio: 1;
		opacity: 0.55;
		rotate: 14deg;
	}
	.star > div {
		background: var(--main);
	}
	.star > div > div {
		background: var(--surface);
	}
	b {
		position: absolute;
		top: 100%;
		color: var(--surface);
		font-family: 'Fira Code', monospace;
		line-height: 1;
		white-space: nowrap;
		opacity: 0.4;
		animation: climb steps(300) infinite;
	}
	b:nth-of-type(even) {
		color: var(--cta);
		opacity: 0.35;
	}
	@keyframes slide {
		to {
			translate: 320px 0;
		}
	}
	@keyframes climb {
		to {
			transform: translateY(-140vh) rotate(40deg);
		}
	}
	:global([data-lite]) :is(.bands, b) {
		animation-play-state: paused;
	}
	@media (prefers-reduced-motion: reduce) {
		.bands,
		b {
			animation-play-state: paused;
		}
	}
</style>
