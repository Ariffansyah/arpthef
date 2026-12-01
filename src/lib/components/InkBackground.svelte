<script lang="ts">
	import { onMount } from 'svelte';
	import { base } from '$app/paths';

	let canvas: HTMLCanvasElement;
	let art: HTMLImageElement;

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const g = ctx;

		const lite = 'lite' in document.documentElement.dataset;
		const dpr = lite ? 1 : Math.min(window.devicePixelRatio || 1, 2);
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const TAU = Math.PI * 2;
		const INK = '21,17,14';
		const RED = '216,35,27';

		let w = 0;
		let h = 0;
		function resize() {
			w = canvas.clientWidth;
			h = canvas.clientHeight;
			canvas.width = Math.max(1, Math.floor(w * dpr));
			canvas.height = Math.max(1, Math.floor(h * dpr));
			g.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
		resize();
		window.addEventListener('resize', resize);

		function rand(seed: number) {
			const s = Math.sin(seed * 12.9898) * 43758.5453;
			return s - Math.floor(s);
		}

		let targetTX = 0;
		let targetTY = 0;
		let tx = 0;
		let ty = 0;
		function onMouse(e: MouseEvent) {
			targetTX = (e.clientX / window.innerWidth - 0.5) * 60;
			targetTY = (e.clientY / window.innerHeight - 0.5) * 60;
		}
		window.addEventListener('mousemove', onMouse);

		/* Dry-brush flecks blown across on the wind, like the streaks in a sumi-e print; one in
		   six is a red petal off the tree. Positions are fractions of the screen, so a resize
		   keeps them where they were. */
		const flecks = Array.from({ length: lite ? 26 : 64 }, (_, i) => ({
			x: rand(i + 1),
			y: rand(i + 50),
			len: 6 + rand(i + 100) * 26,
			wid: 1 + rand(i + 150) * 2.6,
			rot: -0.35 + rand(i + 200) * 0.3,
			speed: 0.02 + rand(i + 250) * 0.05,
			depth: 0.3 + rand(i + 300),
			red: i % 6 === 0,
			seed: i * 7.7
		}));

		type Crow = { x: number; y: number; s: number; v: number; phase: number };
		let crows: Crow[] = [];
		let crowNext = 1.5;

		type Drop = {
			x: number;
			y: number;
			r: number;
			age: number;
			life: number;
			red: boolean;
			seed: number;
		};
		let drops: Drop[] = [];
		let dropNext = 2;

		/* A tapered stroke: thick in the belly, dry at both ends, a little lopsided like a brush. */
		function stroke(x: number, y: number, len: number, wid: number, rot: number) {
			const c = Math.cos(rot);
			const s = Math.sin(rot);
			const hx = (c * len) / 2;
			const hy = (s * len) / 2;
			g.beginPath();
			g.moveTo(x - hx, y - hy);
			g.quadraticCurveTo(x - s * wid, y + c * wid, x + hx, y + hy);
			g.quadraticCurveTo(x + s * wid * 0.5, y - c * wid * 0.5, x - hx, y - hy);
			g.fill();
		}

		/* `flap` runs 1 (wings up) to -1 (down). */
		function crow(x: number, y: number, s: number, flap: number) {
			g.beginPath();
			for (const d of [-1, 1]) {
				g.moveTo(x, y);
				g.quadraticCurveTo(
					x + d * s * 0.45,
					y - s * (0.3 + flap * 0.45),
					x + d * s,
					y - s * flap * 0.5
				);
				g.quadraticCurveTo(x + d * s * 0.45, y - s * (0.05 + flap * 0.2), x, y + s * 0.12);
			}
			g.fill();
			g.beginPath();
			g.ellipse(x, y + s * 0.05, s * 0.2, s * 0.09, 0, 0, TAU);
			g.fill();
		}

		/* An ink drop soaking into the paper: a ragged blot with spatter thrown round it. */
		function blot(x: number, y: number, r: number, seed: number) {
			g.beginPath();
			for (let i = 0; i <= 22; i++) {
				const a = (i / 22) * TAU;
				const rr = r * (0.78 + rand(seed + (i % 22)) * 0.4);
				g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
			}
			g.fill();
			for (let k = 0; k < 9; k++) {
				const a = rand(seed + k * 3.3) * TAU;
				const d = r * (1.3 + rand(seed + k * 5.1) * 1.4);
				g.beginPath();
				g.arc(
					x + Math.cos(a) * d,
					y + Math.sin(a) * d,
					r * (0.04 + rand(seed + k * 7.9) * 0.12),
					0,
					TAU
				);
				g.fill();
			}
		}

		let raf = 0;
		const start = performance.now();
		let lastT = -1;

		function frame() {
			raf = requestAnimationFrame(frame);
			/* On twos (12 fps) like the comic side, which also keeps the redraw cheap. */
			const step = Math.floor((performance.now() - start) * 0.012);
			const t = step / 12;
			if (t === lastT) return;
			const dt = lastT < 0 ? 0 : Math.min(0.1, t - lastT);
			lastT = t;

			tx += (targetTX - tx) * 0.38;
			ty += (targetTY - ty) * 0.38;
			art.style.translate = `${(-tx * 0.12).toFixed(1)}px ${(-ty * 0.12).toFixed(1)}px`;

			g.clearRect(0, 0, w, h);
			const short = Math.min(w, h);

			if (!still) {
				if (t > dropNext) {
					dropNext = t + 4 + Math.random() * 6;
					if (drops.length < 4)
						drops.push({
							x: Math.random() < 0.5 ? 0.04 + Math.random() * 0.22 : 0.74 + Math.random() * 0.22,
							y: 0.1 + Math.random() * 0.8,
							r: 0.012 + Math.random() * 0.03,
							age: 0,
							life: 4 + Math.random() * 4,
							red: Math.random() < 0.35,
							seed: Math.random() * 100
						});
				}
				for (let i = drops.length - 1; i >= 0; i--) {
					const d = drops[i];
					d.age += dt;
					if (d.age >= d.life) {
						drops.splice(i, 1);
						continue;
					}
					const bloom = Math.min(1, d.age / 0.33);
					const fade = Math.min(1, (d.life - d.age) / 1.5);
					g.fillStyle = `rgba(${d.red ? RED : INK}, ${0.8 * fade})`;
					blot(d.x * w + tx * 0.2, d.y * h + ty * 0.2, d.r * short * (0.4 + 0.6 * bloom), d.seed);
				}
			}

			for (const f of flecks) {
				if (!still) {
					f.x += f.speed * f.depth * dt;
					f.y += f.speed * f.depth * dt * 0.35 + Math.sin(t * 1.3 + f.seed) * 0.0008;
					if (f.x > 1.05) {
						f.x = -0.05;
						f.y = rand(f.seed + t) * 1.1 - 0.1;
					}
					if (f.y > 1.05) f.y = -0.05;
				}
				const x = f.x * w + tx * f.depth * 0.3;
				const y = f.y * h + ty * f.depth * 0.3;
				const wob = still ? 0 : Math.sin(t * 2 + f.seed) * 0.25;
				g.fillStyle = `rgba(${f.red ? RED : INK}, ${f.red ? 0.85 : 0.35 + f.depth * 0.35})`;
				stroke(
					x,
					y,
					f.len * (f.red ? 0.45 : 1),
					f.wid * (f.red ? 2 : 1),
					f.rot + (f.red ? wob * 3 : wob * 0.2)
				);
			}

			if (!still) {
				if (t > crowNext) {
					crowNext = t + 5 + Math.random() * 7;
					const n = 1 + Math.floor(Math.random() * 3);
					for (let k = 0; k < n && crows.length < 5; k++)
						crows.push({
							x: 1.08 + k * 0.05,
							y: 0.08 + Math.random() * 0.3 + k * 0.03,
							s: short * (0.012 + Math.random() * 0.012),
							v: 0.05 + Math.random() * 0.03,
							phase: Math.random() * 4
						});
				}
				g.fillStyle = `rgb(${INK})`;
				for (let i = crows.length - 1; i >= 0; i--) {
					const c = crows[i];
					c.x -= c.v * dt;
					if (c.x < -0.08) {
						crows.splice(i, 1);
						continue;
					}
					const flap = [1, 0.3, -0.8, 0.3][Math.floor(step / 2 + c.phase) % 4];
					crow(c.x * w + tx * 0.5, c.y * h + Math.sin(t * 1.5 + c.phase) * 6 + ty * 0.5, c.s, flap);
				}
			}
		}
		raf = requestAnimationFrame(frame);

		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('resize', resize);
			window.removeEventListener('mousemove', onMouse);
		};
	});
</script>

<!-- Scaled past the edges so the parallax never shows the page behind it. -->
<img
	bind:this={art}
	src="{base}/assets/ink/torii.webp"
	alt=""
	class="absolute inset-0 h-full w-full scale-110 object-cover object-[50%_40%] opacity-85 mix-blend-multiply"
/>
<canvas bind:this={canvas} class="absolute inset-0 h-full w-full"></canvas>
