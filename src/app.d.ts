import type { Color, Theme } from '$lib/themes';

declare global {
	namespace App {
		interface Locals {
			theme?: Theme;
			color?: Color;
		}
	}
}

export {};
