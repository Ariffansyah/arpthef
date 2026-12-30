/** A smaller copy of a project image, made by Supabase. Images hosted anywhere else are left as they are. */
export const thumb = (url: string | undefined, width = 640) =>
	!url
		? '/assets/placeholder.webp'
		: url.includes('/storage/v1/object/public/')
			? `${url.replace('/object/public/', '/render/image/public/')}?width=${width}&resize=contain`
			: url;
