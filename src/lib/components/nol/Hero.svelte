<script module lang="ts">
	/** The last character drawn. Every page shows him, and drawing him takes a weak CPU half a second. */
	let print: HTMLCanvasElement | undefined;
	let printed: string | undefined;
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { inkReady, pen } from './ascii';
	import shadow from './shadow.json';

	let canvas: HTMLCanvasElement;

	onMount(() => {
		const { color, lite } = document.documentElement.dataset;
		// Canvas pixels per character: whole numbers, or seams show between the columns.
		const sharp = lite === undefined && canvas.clientHeight * devicePixelRatio > 1700;
		const [W, H] = sharp ? [8, 13] : [5, 8];
		const ready = print && printed === color && print.width >= shadow.cols * W ? print : undefined;
		canvas.width = ready?.width ?? shadow.cols * W;
		canvas.height = ready?.height ?? shadow.rows.length * H;
		const ctx = canvas.getContext('2d')!;
		if (ready) {
			ctx.drawImage(ready, 0, 0);
			canvas.dataset.drawn = '';
			return;
		}
		let gone = false;
		// He fades out at the bottom. Drawn in, because a CSS mask would be worked out again on every frame.
		const fade = ctx.createLinearGradient(0, canvas.height * 0.84, 0, canvas.height);
		fade.addColorStop(0, '#000');
		fade.addColorStop(1, 'transparent');

		/** A few rows a frame, so a weak CPU can still answer taps while he is drawn. */
		function draw(drawRow: ReturnType<typeof pen>, r = 0) {
			if (gone) return;
			const until = performance.now() + 6;
			for (; r < shadow.rows.length && performance.now() < until; r++) {
				drawRow(shadow.rows[r], r);
				ctx.save();
				ctx.beginPath();
				ctx.rect(0, r * H, canvas.width, H);
				ctx.clip();
				ctx.globalCompositeOperation = 'destination-in';
				ctx.fillStyle = fade;
				ctx.fillRect(0, r * H, canvas.width, H);
				ctx.restore();
			}
			if (r < shadow.rows.length) requestAnimationFrame(() => draw(drawRow, r));
			else [print, printed] = [canvas, color];
		}

		inkReady(H).then(() => {
			if (gone) return;
			draw(pen(ctx, W, H));
			canvas.dataset.drawn = '';
		});

		return () => {
			gone = true;
		};
	});
</script>

<div class="hero">
	<canvas bind:this={canvas}></canvas>
</div>
