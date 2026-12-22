/** Every theme visitors can be shown; /backstage picks the live one. */
export const themes = {
	comic: { name: 'Comic', about: 'Navy and crimson comic panels with portals.' },
	nol: {
		name: 'NOL',
		about:
			'Violet and lime poster with an ASCII character, keyboard lettering and a game-menu sidebar.'
	}
};

export type Theme = keyof typeof themes;
export const DEFAULT_THEME: Theme = 'comic';
export const isTheme = (value: unknown): value is Theme =>
	typeof value === 'string' && Object.hasOwn(themes, value);
