<script lang="ts">
	import './nol.css';
	import { onMount, tick } from 'svelte';
	import { beforeNavigate, onNavigate } from '$app/navigation';
	import { navigating } from '$app/state';
	import { inkReady, pen } from './ascii';
	import Cut from './Cut.svelte';
	import shadow from './shadow.json';
	import stare from './stare.txt?raw';

	/** Page changes in NOL: a Persona cut-in tears across the old page, bursts over it, and is cut in two on the new one. */
	const STARE = 850;
	const SETTLE = 60;

	// The strip lies level here and CSS tilts it: 1556 x 684 units, with its middle at 778, 342.
	/** One repeat of the torn edge, 600 units long: x, then how far out the paper starts, the paper ends and the ink ends. */
	const TEAR = [
		[0, -7, 9, 24],
		[29, 3, 10, 36],
		[44, 1, 12, 22],
		[63, 6, 47, 60],
		[115, -6, 4, 21],
		[143, 0, 17, 49],
		[177, 6, 22, 35],
		[226, 2, 48, 70],
		[273, -5, 33, 45],
		[325, -3, 6, 23],
		[345, 0, 31, 44],
		[371, -1, 25, 42],
		[422, -4, 5, 27],
		[466, 5, 39, 55],
		[497, 4, 42, 71],
		[529, 1, 18, 33],
		[571, -6, 1, 35]
	];
	const REPEAT = 600;
	/** Slivers and scraps of paper, each cut out and thrown on its own. */
	const SHARDS =
		'M64 392L132 366L150 374L246 344L206 372L216 378L150 396L136 390ZM372 158L452 104L470 112L566 92L528 116L540 124L462 138L446 130ZM150 236L212 186L240 190L216 214ZM640 92L676 78L704 84L668 98ZM828 110L900 52L960 48L1046 6L1022 60L1030 116L1008 72L930 84L890 82ZM990 418L1052 318L1012 330L1064 296L1088 238L1086 290L1150 262L1092 310L1064 372ZM968 282L990 212L996 240ZM356 588L424 536L446 542L520 520L470 552L436 570L412 604L404 580ZM548 560L620 528L596 556ZM1100 600L1150 524L1144 560L1176 548ZM1120 92L1142 18L1152 40ZM228 164L205 163L175 162L165 148L191 138L226 139ZM480 113L471 122L457 111L461 98L478 100ZM771 90L744 100L719 87L717 57L761 61ZM967 95L945 101L936 96L943 81L965 82ZM1193 83L1177 103L1153 81L1167 62L1186 63ZM77 523L61 524L41 520L37 499L69 495ZM393 579L354 597L329 582L351 555L373 560ZM677 568L663 572L641 566L640 553L661 538L668 543ZM887 587L874 605L842 589L851 558L884 565ZM1107 579L1091 582L1063 570L1081 558L1107 556Z';
	const shards = SHARDS.split(/(?=M)/).map((d, i) => {
		const n = d.match(/\d+/g)!.map(Number);
		const [xs, ys] = [n.filter((_, k) => k % 2 === 0), n.filter((_, k) => k % 2)];
		const [x, y] = [Math.min(...xs) - 4, Math.min(...ys) - 4];
		const [w, h] = [Math.max(...xs) + 4 - x, Math.max(...ys) + 4 - y];
		// Measured from the middle of the strip. Paper on the strip streams along it; the rest is thrown off its edges.
		const [cx, cy] = [x + w / 2 - 618, y + h / 2 - 342];
		const [dx, dy] = Math.abs(cy) < 130 ? [620, 0] : [-cx * 0.5, Math.sign(cy) * 110 - cy];
		const style = `--x:${x + 160};--y:${y};--w:${w};--h:${h};--dx:${dx};--dy:${dy};--i:${i % 6};--t:${0.9 + ((i * 7) % 10) / 8}s`;
		return { d, view: `${x} ${y} ${w} ${h}`, style };
	});
	/** Speed lines: height on the strip, length, thickness, seconds per pass. The last three fly outside it. */
	const STREAKS = [
		[262, 520, 12, 0.42],
		[318, 300, 5, 0.3],
		[371, 640, 16, 0.5],
		[421, 380, 7, 0.34],
		[95, 700, 4, 0.38],
		[560, 520, 5, 0.31],
		[630, 800, 3, 0.45]
	];

	/** His head as it is on the pages, cut from shadow.json: first and last row, first and last column. */
	const HEAD = [25, 77, 82, 220];
	/** The eyes the pages leave in shadow, in the same keys. They start at row 57, column 109, which CSS places. */
	const eyeRows = stare.trimEnd().split('\n');

	let phase = $state<'idle' | 'in' | 'cover' | 'out'>('idle');
	let label = $state('');
	let box: HTMLElement;
	let face: HTMLCanvasElement;
	let eyes: HTMLCanvasElement;
	let edges: HTMLCanvasElement[] = $state([]);
	let painted: string | undefined;
	let parts: Generator<undefined, void> | undefined;
	let latest = 0;
	let struck: Promise<unknown> | undefined;

	const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

	/** Draws until the time given. Ahead of the first click that is a few rows a frame, so a weak CPU can still
	 *  answer taps; a click that comes sooner has the rest drawn at once. */
	function draw(until = Infinity) {
		const { color } = document.documentElement.dataset;
		if (painted !== color) [painted, parts] = [color, paint()];
		while (performance.now() < until) if (parts!.next().done) return;
		requestAnimationFrame(() => draw(performance.now() + 6));
	}

	/** Every part is drawn once per colour, so a page change only has to move them. */
	function* paint() {
		const { lite } = document.documentElement.dataset;
		const css = getComputedStyle(box);
		const ink = (name: string) => (name.startsWith('--') ? css.getPropertyValue(name) : name);
		const width = Math.max(innerWidth * 1.26, 1133) * devicePixelRatio;
		const size = lite === undefined ? Math.min(1.5, Math.max(1, width / 1556)) : 1;
		const sheet = (canvas: HTMLCanvasElement, w: number, h: number) => {
			canvas.width = w * size;
			canvas.height = h * size;
			const ctx = canvas.getContext('2d')!;
			ctx.scale(size, size);
			return ctx;
		};

		for (const edge of edges) {
			const ctx = sheet(edge, 2256, 100);
			for (const [end, color] of [
				[3, '--k'],
				[2, '#fff']
			] as const) {
				ctx.beginPath();
				const points = [0, 1, 2, 3].flatMap((n) =>
					TEAR.map((p) => [p[0] + n * REPEAT, ...p.slice(1)])
				);
				for (const p of points) ctx.lineTo(p[0], 86 - p[end]);
				for (const p of points.reverse()) ctx.lineTo(p[0], 86 - p[1]);
				ctx.fillStyle = ink(color);
				ctx.fill();
			}
		}

		// Canvas pixels per character: whole numbers, or seams show between the columns.
		const [W, H] = size > 1 ? [8, 13] : [5, 8];
		const [top, bottom, left, right] = HEAD;
		face.width = (right - left) * W;
		face.height = (bottom - top) * H;
		const ctx = face.getContext('2d')!;
		// CSS turns him upright, so the strip he is trimmed to leans the other way here.
		ctx.scale(W / 4.5, H / 7.364);
		ctx.translate(310.5, 199);
		ctx.rotate(-0.087);
		ctx.beginPath();
		for (const [x, y] of [
			[-400, -127],
			[400, -159],
			[400, 159],
			[-400, 127]
		])
			ctx.lineTo(x, y);
		ctx.clip();
		ctx.setTransform(1, 0, 0, 1, -left * W, -top * H);
		const drawFace = pen(ctx, W, H);
		for (let r = top; r < bottom; r++) {
			yield;
			drawFace(' '.repeat(left) + shadow.rows[r].slice(left, right), r);
		}

		eyes.width = Math.max(...eyeRows.map((row) => row.length)) * W;
		eyes.height = eyeRows.length * H;
		eyeRows.forEach(pen(eyes.getContext('2d')!, W, H));
	}

	// Drawn ahead of the first click, once the page has settled. Safari has no requestIdleCallback.
	onMount(() => {
		const start = () => draw(performance.now() + 6);
		inkReady(13).then(() => (window.requestIdleCallback ?? setTimeout)(start));
	});

	/** Resolves when the cut-in has stopped moving. A background tab pauses animations, hence the limit. */
	async function still() {
		await tick();
		const moves = [...box.querySelectorAll('.strip, .half')].flatMap((el) => el.getAnimations());
		await Promise.race([Promise.allSettled(moves.map((a) => a.finished)), sleep(1000)]);
	}

	async function cover() {
		await struck;
		phase = 'cover';
		await still();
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
			draw();
			phase = 'in';
			struck = Promise.all([still(), sleep(STARE)]);
			// Closed first if it is still leaving, which starts every animation over. The top layer, because the
			// game menu is a modal dialog and would cover a z-index.
			if (box.matches(':popover-open')) box.hidePopover();
			box.showPopover();
		}
		// A failed load clears the cut-in too; a replaced one waits for its replacement.
		const open = async () => {
			await struck;
			do await sleep(SETTLE);
			while (navigating.to);
			if (id !== latest) return;
			if (phase === 'in') await cover();
			phase = 'out';
			await still();
			if (id !== latest) return;
			phase = 'idle';
			box?.hidePopover();
		};
		nav.complete.then(open, open);
	});

	// The page swaps only once it is out of sight.
	onNavigate(() => (phase === 'in' || phase === 'cover' ? cover() : undefined));
</script>

<div bind:this={box} popover="manual" class="nol load {phase}" aria-hidden="true">
	<div class="strip">
		<div class="band"></div>
		{#each STREAKS as [y, w, h, t] (y)}
			<div class="streak" style="--y:{y};--w:{w};--h:{h};--t:{t}s"></div>
		{/each}
		<div class="who">
			<canvas bind:this={face}></canvas>
			<canvas bind:this={eyes} class="eyes"></canvas>
			<div class="glint"></div>
		</div>
		<canvas bind:this={edges[0]} class="edge"></canvas>
		<canvas bind:this={edges[1]} class="edge under"></canvas>
		{#each shards as { d, view, style } (d)}
			<svg class="shard" viewBox={view} {style}><path {d} /></svg>
		{/each}
	</div>
	<div class="hit"></div>
	<div class="sheet">
		<div class="half"></div>
		<div class="half"></div>
		<div class="slash"></div>
	</div>
	{#if phase !== 'idle'}
		<div class="name f">
			{#key label}<Cut text={label} />{/key}
			<div class="bar"></div>
		</div>
	{/if}
</div>

<style>
	/* Everything here moves by transform or opacity alone, which weak devices can still do smoothly. */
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
		background: color-mix(in srgb, var(--k) 62%, transparent);
	}
	.out {
		background: none;
	}
	/* Never narrower than the face needs, so phones crop the strip's ends and not the eyes. --u is one unit. */
	.strip {
		--u: calc(max(126vw, 1133px) / 1556);
		position: absolute;
		top: calc(50% - var(--u) * 342);
		left: calc(50% - var(--u) * 778);
		width: calc(var(--u) * 1556);
		height: calc(var(--u) * 684);
		rotate: -9deg;
		animation: strike 0.56s backwards;
	}
	.strip * {
		position: absolute;
	}
	.cover .strip {
		scale: 3.4;
		rotate: -2deg;
		transition:
			scale 0.24s cubic-bezier(0.7, 0, 1, 0.6),
			rotate 0.24s ease-in;
	}
	.out :is(.strip, .hit) {
		visibility: hidden;
	}
	.band {
		inset: 0;
		background: var(--hot);
		clip-path: polygon(0 33%, 100% 24%, 100% 76%, 0 67%);
	}
	.streak {
		top: calc(var(--u) * var(--y));
		left: 0;
		width: calc(var(--u) * var(--w));
		height: calc(var(--u) * var(--h));
		background: #fff;
		opacity: 0.55;
		animation: rush var(--t) linear infinite;
	}
	.streak:nth-of-type(odd) {
		background: var(--k);
		opacity: 0.3;
	}
	.who {
		top: 50%;
		left: 50%;
		rotate: 5deg;
		animation: arrive 3s 0.13s both;
	}
	/* 4.5 x 7.364 units a character, the shape they have on the pages. */
	.who canvas {
		top: calc(var(--u) * -199);
		left: calc(var(--u) * -310.5);
		width: calc(var(--u) * 621);
		height: calc(var(--u) * 383);
		max-width: none;
	}
	/* Shut until he has arrived, then they snap open. On a slow load he blinks. */
	.who .eyes {
		top: calc(var(--u) * 36.6);
		left: calc(var(--u) * -189);
		width: calc(var(--u) * 378);
		height: calc(var(--u) * 81);
		animation:
			wake 0.2s var(--snap) 0.42s backwards,
			blink 1.9s 1.1s infinite;
	}
	.glint {
		top: calc(var(--u) * -36);
		left: calc(var(--u) * 16);
		width: calc(var(--u) * 200);
		height: calc(var(--u) * 200);
		background: #fff;
		clip-path: polygon(50% 0, 53% 47%, 100% 50%, 53% 53%, 50% 100%, 47% 53%, 0 50%, 47% 47%);
		animation: glint 0.42s ease-out 0.5s both;
	}
	/* The torn paper runs along both sides, in opposite directions and on twos. */
	.edge {
		--lean: -2.28deg;
		top: calc(var(--u) * 117);
		left: calc(var(--u) * -50);
		width: calc(var(--u) * 2256);
		height: calc(var(--u) * 100);
		max-width: none;
		transform-origin: calc(var(--u) * 828) 86%;
		animation: tear 1.5s steps(18) infinite;
	}
	.under {
		--lean: 2.28deg;
		top: calc(var(--u) * 395);
		animation-name: tear-under;
	}
	.shard {
		top: calc(var(--u) * var(--y));
		left: calc(var(--u) * var(--x));
		width: calc(var(--u) * var(--w));
		height: calc(var(--u) * var(--h));
		fill: #fff;
		stroke: var(--k);
		stroke-width: 5;
		stroke-linejoin: round;
		animation:
			fly 3.4s calc(0.13s + var(--i) * 14ms) both,
			tumble var(--t) linear calc(0.3s + var(--i) * 60ms) infinite;
	}
	.shard:nth-of-type(even) {
		animation-name: fly, flutter;
	}
	/* Every moving piece costs a weak CPU a little, so it gets half the paper and no lines off the strip. */
	:global([data-lite]) :is(.shard:nth-of-type(even), .streak:nth-of-type(n + 6)) {
		display: none;
	}
	.hit {
		position: absolute;
		inset: 0;
		background: #fff;
		animation: hit 0.2s ease-out 0.12s both;
	}
	/* Two halves of one plain sheet, which the slash cuts apart. */
	.sheet {
		position: absolute;
		inset: -60vmax;
		rotate: -9deg;
	}
	.half {
		position: absolute;
		inset: 0 0 calc(50% - 1px);
		background: var(--hot);
		opacity: 0;
	}
	.half + .half {
		inset: calc(50% - 1px) 0 0;
	}
	.cover .half {
		opacity: 1;
		transition: opacity 0.1s 0.14s;
	}
	.out .half {
		opacity: 1;
		translate: -7vw -62vmax;
		transition: translate 0.36s cubic-bezier(0.7, 0, 0.3, 1) 0.11s;
	}
	.out .half + .half {
		translate: 7vw 62vmax;
	}
	.slash {
		position: absolute;
		top: calc(50% - 5px);
		width: 100%;
		height: 10px;
		background: #fff;
		scale: 0 1;
	}
	.out .slash {
		animation: slash 0.34s ease-out both;
	}
	.name {
		position: absolute;
		right: 6vw;
		bottom: 9vh;
		display: grid;
		gap: 0.45em;
		font-size: min(8.5vw, 4.5rem);
		rotate: -5deg;
	}
	.out .name {
		animation: leave 0.14s ease-in both;
	}
	.bar {
		width: 100%;
		height: 10px;
		border: 2px solid #fff;
		overflow: hidden;
		background: var(--k);
	}
	.bar::before {
		content: '';
		display: block;
		width: 35%;
		height: 100%;
		background: var(--hot);
		animation: load 0.7s linear infinite;
	}
	/* A thin slash across the screen, then it tears open and the blow shakes it. */
	@keyframes strike {
		from {
			scale: 1 0.02;
			translate: -110vw 17vw;
			animation-timing-function: ease-out;
		}
		23% {
			scale: 1 0.02;
			translate: 0 0;
			animation-timing-function: cubic-bezier(0.1, 0.8, 0.3, 1);
		}
		42% {
			scale: 1.04 1.3;
			translate: 1.4vw -1vw;
		}
		56% {
			scale: 1 0.93;
			translate: -1vw 0.8vw;
		}
		72% {
			scale: 1 1.04;
			translate: 0.5vw -0.3vw;
		}
	}
	@keyframes rush {
		from {
			translate: calc(var(--u) * 1556) 0;
		}
		to {
			translate: calc(var(--u) * var(--w) * -1) 0;
		}
	}
	@keyframes arrive {
		from {
			translate: calc(var(--u) * 640) 0;
			animation-timing-function: cubic-bezier(0.1, 0.9, 0.2, 1);
		}
		12% {
			translate: calc(var(--u) * 14) 0;
			animation-timing-function: linear;
		}
		to {
			translate: calc(var(--u) * -60) 0;
		}
	}
	@keyframes wake {
		from {
			scale: 1 0;
		}
	}
	@keyframes blink {
		0%,
		90%,
		100% {
			scale: 1;
		}
		95% {
			scale: 1 0.04;
		}
	}
	@keyframes glint {
		from {
			scale: 0;
			rotate: -50deg;
		}
		35% {
			scale: 1.3;
		}
		to {
			scale: 0;
			rotate: 60deg;
		}
	}
	@keyframes tear {
		from {
			transform: rotate(var(--lean)) translateX(0);
		}
		to {
			transform: rotate(var(--lean)) translateX(calc(var(--u) * -600));
		}
	}
	@keyframes tear-under {
		from {
			transform: rotate(var(--lean)) translateX(calc(var(--u) * -600)) scaleY(-1);
		}
		to {
			transform: rotate(var(--lean)) translateX(0) scaleY(-1);
		}
	}
	/* Thrown out hard, then it drifts on and starts to fall. */
	@keyframes fly {
		from {
			opacity: 0;
			scale: 0.2;
			translate: calc(var(--u) * var(--dx)) calc(var(--u) * var(--dy));
			animation-timing-function: cubic-bezier(0.1, 0.8, 0.3, 1);
		}
		2% {
			opacity: 1;
		}
		13% {
			scale: 1;
			translate: 0 0;
			animation-timing-function: linear;
		}
		to {
			opacity: 1;
			translate: calc(var(--u) * var(--dx) * -0.5) calc(var(--u) * (var(--dy) * -0.9 + 70));
		}
	}
	@keyframes tumble {
		from {
			rotate: 1 0.5 0 0deg;
		}
		to {
			rotate: 1 0.5 0 360deg;
		}
	}
	@keyframes flutter {
		from {
			rotate: 0.3 1 0.5 0deg;
		}
		to {
			rotate: 0.3 1 0.5 -360deg;
		}
	}
	@keyframes hit {
		from,
		to {
			opacity: 0;
		}
		20% {
			opacity: 0.7;
		}
	}
	@keyframes slash {
		from {
			scale: 0 1;
			translate: -50% 0;
		}
		35% {
			opacity: 1;
			scale: 1 1;
			translate: 0 0;
		}
		to {
			opacity: 0;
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
			translate: -100% 0;
		}
		to {
			translate: 290% 0;
		}
	}
</style>
