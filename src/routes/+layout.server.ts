import { getTheme } from '$lib/server/db';

export const load = async ({ locals }) => {
	locals.theme = await getTheme();
	return { theme: locals.theme };
};
