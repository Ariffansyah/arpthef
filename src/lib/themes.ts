/** Every theme visitors can be shown; /backstage picks the live one. */
export const themes = {
	comic: { name: 'Comic', about: 'Navy and crimson comic panels with portals.' },
	nol: {
		name: 'NOL',
		about: 'Two-color poster with an ASCII character, keyboard lettering and a game-menu sidebar.'
	}
};

export type Theme = keyof typeof themes;
export const DEFAULT_THEME: Theme = 'comic';
export const isTheme = (value: unknown): value is Theme =>
	typeof value === 'string' && Object.hasOwn(themes, value);

/** The colours NOL comes in, also picked in /backstage; app.css holds the palettes. */
export const colors = {
	purple: 'Purple + lime',
	jade: 'Jade + gold',
	pink: 'Pink + cyan',
	red: 'Red + lemon',
	blue: 'Blue + amber',
	orange: 'Orange + mint',
	black: 'Black + coral'
};

export type Color = keyof typeof colors;
export const DEFAULT_COLOR: Color = 'purple';
export const isColor = (value: unknown): value is Color =>
	typeof value === 'string' && Object.hasOwn(colors, value);
