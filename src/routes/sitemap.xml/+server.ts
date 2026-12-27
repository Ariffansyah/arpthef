import { SITE } from '$lib/constant/site';
import { getProjects, getTheme, PUBLIC_CACHE } from '$lib/server/db';

export const GET = async () => {
	const [projects, { theme }] = await Promise.all([getProjects(), getTheme()]);
	const paths = [
		'/',
		'/about',
		'/projects',
		// The comic theme redirects these to sections of its home page.
		...(theme === 'nol' ? ['/experience', '/contact'] : []),
		...projects.map((p) => `/projects/${p.slug}`)
	];
	const urls = paths.map((path) => `\t<url><loc>${SITE}${path}</loc></url>`).join('\n');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
		{ headers: { ...PUBLIC_CACHE, 'content-type': 'application/xml' } }
	);
};
