import { DEFAULT_COLOR } from '$lib/themes';
import shadow from './shadow.json';

const KEY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** From dim to bright. Past these come the shades ░ ▒ ▓ and solid bars, drawn by hand below. */
const RAMP = ['', "'`.,", ':;~^', '┐└┌┘¬', '╗╚╔╝╦', '║╣╠╬'];
const SOLID = RAMP.length + 3;

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const inks = shadow.colors.map((hex) => {
	const rgb = channels(hex);
	const light = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
	// Pure violet is dark by luminance alone, so the strongest channel counts more.
	const glow = (Math.max(...rgb) / 255) * 0.6 + light * 0.4;
	const level = Math.max(0, Math.min(SOLID, Math.round(((glow - 0.1) / 0.6) * SOLID)));
	// Thin characters need a brighter ink than blocks to show on the dark page.
	const lift = level < RAMP.length ? 1.4 : 1;
	return { level, lift, rgb };
});

/** Resolves once the characters can be drawn. A failed load still does, in the browser's own monospace. */
export const inkReady = (H: number) =>
	document.fonts.load(`700 ${H}px 'Fira Code'`, RAMP.join('')).catch(() => {});

/** The pen the character is drawn with, on the pages and in the cut-in between them. It takes the canvas's
 *  theme colours, and draws one row of keys from shadow.json at W x H pixels a character. */
export function pen(ctx: CanvasRenderingContext2D, W: number, H: number) {
	const css = getComputedStyle(ctx.canvas);
	const page = css.getPropertyValue('--k');
	const [body, trim] = ['--shadow', '--cta'].map((name) => channels(css.getPropertyValue(name)));
	const paints = inks.map(({ rgb, lift }) => {
		let tint = rgb;
		// He is drawn in purple and lime, so other colours keep only his brightness and whiteness.
		if (document.documentElement.dataset.color !== DEFAULT_COLOR) {
			const top = Math.max(...rgb) / 255;
			const white = top && Math.min(...rgb) / 255 / top;
			tint = (rgb[1] > rgb[2] ? trim : body).map((c) => top * (c + (255 - c) * white));
		}
		return `rgb(${tint.map((c) => Math.min(255, c * lift)).join()})`;
	});
	ctx.font = `700 ${H}px 'Fira Code', monospace`;
	ctx.textBaseline = 'middle';

	return (row: string, r: number) => {
		const y = r * H;
		// Tall characters would spill into the rows around them.
		ctx.save();
		ctx.beginPath();
		ctx.rect(0, y, row.length * W, H);
		ctx.clip();
		[...row].forEach((key, c) => {
			if (key === ' ') return;
			const ink = KEY.indexOf(key);
			const { level } = inks[ink];
			const x = c * W;
			ctx.fillStyle = page;
			ctx.fillRect(x, y, W, H);
			ctx.fillStyle = paints[ink];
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
	};
}
