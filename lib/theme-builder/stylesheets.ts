/**
 * The stylesheets a theme file goes on top of. The file is the same for
 * every one; what differs is the package, the imports before the theme's
 * stylesheet, and which of its stylesheets an app takes.
 */
export const FLAVOURS = {
  tailwind: {
    pkg: "@gridkitjs/theme-tailwind",
    before: ["tailwindcss"],
  },
  css: {
    pkg: "@gridkitjs/theme-css",
    before: [],
  },
} as const satisfies Record<string, { pkg: string; before: readonly string[] }>;

export type Flavour = keyof typeof FLAVOURS;

/**
 * Each theme package's stylesheets, by what an app shows: the grid's
 * stylesheet imports the forms one, so it styles a form beside the grid
 * too, and the forms one alone styles forms in an app with no grid.
 */
export const STYLESHEETS = {
  grid: "styles.css",
  forms: "forms.css",
} as const;

export type StylesheetScope = keyof typeof STYLESHEETS;

/** What an app's CSS entry imports before the theme file, in order. */
export function stylesheetImports(
  flavour: Flavour,
  scope: StylesheetScope,
): string[] {
  const { pkg, before } = FLAVOURS[flavour];
  return [...before, `${pkg}/${STYLESHEETS[scope]}`];
}
