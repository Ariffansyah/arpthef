import { DEFAULT_THEME } from '$lib/themes';

// The root layout's load sets locals.theme before anything renders, so the first paint already has it.
export const handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%theme%', event.locals.theme ?? DEFAULT_THEME)
	});
