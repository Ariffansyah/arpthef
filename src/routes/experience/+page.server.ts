import { redirect } from '@sveltejs/kit';
import { getExperiences, PUBLIC_CACHE } from '$lib/server/db';

export const load = async ({ parent, setHeaders }) => {
	// The comic theme keeps this as a section of its home page.
	if ((await parent()).theme !== 'nol') redirect(307, '/#experience');
	setHeaders(PUBLIC_CACHE);
	return { experiences: await getExperiences() };
};
