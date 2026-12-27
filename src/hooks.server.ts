import { DEFAULT_COLOR, DEFAULT_THEME } from '$lib/themes';

// The root layout's load sets these locals before anything renders, so the first paint already has them.
export const handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) =>
			html
				.replace('%theme%', event.locals.theme ?? DEFAULT_THEME)
				.replace('%color%', event.locals.color ?? DEFAULT_COLOR)
	});
