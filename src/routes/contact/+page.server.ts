import { redirect } from '@sveltejs/kit';

export const load = async ({ parent }) => {
	// The comic theme keeps this as a section of its home page. Temporary, since the theme can change.
	if ((await parent()).theme !== 'nol') redirect(307, '/#contact');
};
