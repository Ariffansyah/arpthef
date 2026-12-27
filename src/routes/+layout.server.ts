import { getTheme } from '$lib/server/db';
import { DEFAULT_COLOR } from '$lib/themes';

export const load = async ({ locals }) => {
	const { theme, color } = await getTheme();
	locals.theme = theme;
	locals.color = color;
	// Purple keeps the plain file name, which link previews already out there point at.
	const logo = theme === 'nol' && color !== DEFAULT_COLOR ? `nol-${color}` : theme;
	return { theme, color, logo };
};
