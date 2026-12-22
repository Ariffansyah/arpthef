<script lang="ts">
	import { onMount } from 'svelte';
	import shadow from './shadow.json';

	/** Canvas pixels per character: whole numbers, or seams show between the columns. */
	const W = 11;
	const H = 18;
	const KEY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
	/** From dim to bright. Past these come the shades ░ ▒ ▓ and solid bars, drawn by hand below. */
	const RAMP = ['', "'`.,", ':;~^', '┐└┌┘¬', '╗╚╔╝╦', '║╣╠╬'];
	const SOLID = RAMP.length + 3;

	let canvas: HTMLCanvasElement;

	const inks = shadow.colors.map((hex) => {
		const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
		const light = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
		// Pure violet is dark by luminance alone, so the strongest channel counts more.
		const glow = (Math.max(...rgb) / 255) * 0.6 + light * 0.4;
		const level = Math.max(0, Math.min(SOLID, Math.round(((glow - 0.1) / 0.6) * SOLID)));
		// Thin characters need a brighter ink than blocks to show on the dark page.
		const lift = level < RAMP.length ? 1.4 : 1;
		return { level, color: `rgb(${rgb.map((c) => Math.min(255, c * lift)).join()})` };
	});

	onMount(() => {
		const ctx = canvas.getContext('2d')!;
		let gone = false;
		const page = getComputedStyle(canvas).getPropertyValue('--k');

		function draw() {
			shadow.rows.forEach((row, r) => {
				const y = r * H;
				// Tall characters would spill into the rows around them.
				ctx.save();
				ctx.beginPath();
				ctx.rect(0, y, canvas.width, H);
				ctx.clip();
				[...row].forEach((key, c) => {
					if (key === ' ') return;
					const { level, color } = inks[KEY.indexOf(key)];
					const x = c * W;
					ctx.fillStyle = page;
					ctx.fillRect(x, y, W, H);
					ctx.fillStyle = color;
					if (level === SOLID) {
						ctx.fillRect(x, y, W, H * 0.8);
					} else if (level >= RAMP.length) {
						const step = level - RAMP.length;
						for (let i = 0; i < 12; i++) {
							const [dx, dy] = [i % 3, Math.floor(i / 3)];
							const odd = (dx + dy) % 2;
							if (step === 1 ? odd : step === 2 ? odd || dy % 2 : odd && dy % 2)
								ctx.fillRect(x + (dx * W) / 3, y + dy * H * 0.2, W / 3, H * 0.2);
						}
					} else if (level) {
						const set = RAMP[level];
						ctx.fillText(set[(r * 7 + c * 13 + (r ^ c)) % set.length], x, y + H / 2);
					}
				});
				ctx.restore();
			});
		}

		const font = `700 ${H}px 'Fira Code'`;
		// A failed font load still draws, in the browser's own monospace.
		document.fonts
			.load(font, RAMP.join(''))
			.catch(() => {})
			.then(() => {
				if (gone) return;
				ctx.font = `${font}, monospace`;
				ctx.textBaseline = 'middle';
				draw();
				canvas.dataset.drawn = '';
			});

		return () => {
			gone = true;
		};
	});
</script>

<div class="hero">
	<canvas bind:this={canvas} width={shadow.cols * W} height={shadow.rows.length * H}></canvas>
</div>
