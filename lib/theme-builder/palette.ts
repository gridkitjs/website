import { formatOklch, parseOklch, type Oklch } from "./color.ts";
import {
  CONTRAST_PAIRS,
  contrastIssues,
  type ContrastPair,
} from "./contrast.ts";
import {
  isColorToken,
  type ColorPair,
  type ColorSide,
  type ColorToken,
  type Token,
} from "./manifest.ts";
import { resolvedColor } from "./resolve.ts";
import { defaultTheme, type Theme } from "./theme.ts";

/** The token the palette helper takes the accent from, and proposes. */
export const ACCENT = "--gridkit-accent";

/** The colours the palette helper derives from one accent. */
export const ACCENT_TOKENS = [
  ACCENT,
  "--gridkit-selected",
  "--gridkit-selected-strong",
  "--gridkit-hover-line",
] as const;

/** An accent colour, with its default on each side read as oklch. */
interface AccentDefault extends Readonly<Record<ColorSide, Oklch>> {
  token: ColorToken;
}

/**
 * The accent colours with their defaults, by token name, or `undefined` if
 * one isn't a plain `oklch()` to derive from.
 */
function readDefaults(
  tokens: readonly Token[],
): ReadonlyMap<string, AccentDefault> | undefined {
  const names = new Set<string>(ACCENT_TOKENS);
  const defaults = new Map<string, AccentDefault>();
  for (const token of tokens) {
    if (!names.has(token.name) || !isColorToken(token)) continue;
    const light = parseOklch(token.default.light);
    const dark = parseOklch(token.default.dark);
    if (light === undefined || dark === undefined) return undefined;
    defaults.set(token.name, { token, light, dark });
  }
  return defaults.size === names.size ? defaults : undefined;
}

/**
 * The contrast pairs that changing one colour on `side` reaches: the pairs
 * it is part of, and those of every colour that reads it, such as a pressed
 * toggle's fill, which is the strong selection by default. `changed` is
 * the default theme with that colour set to any other value.
 */
function reachedPairs(
  changed: Theme,
  defaults: Theme,
  tokens: readonly Token[],
  side: ColorSide,
): ContrastPair[] {
  const reads = (name: string) =>
    resolvedColor(changed, tokens, name, side) !==
    resolvedColor(defaults, tokens, name, side);
  return CONTRAST_PAIRS.filter(
    ({ foreground, background }) => reads(foreground) || reads(background),
  );
}

/**
 * The accent colours for both sides, derived from one accent. Each keeps
 * its default lightness, so what sits on it stays as readable as the
 * defaults make it, and takes the accent's hue, with its default chroma
 * scaled by the accent's against the default accent's. A colour that would
 * still push a contrast pair under AA against the default palette loses
 * chroma until it passes. `undefined` when the defaults aren't plain
 * `oklch()` colours to derive from.
 */
export function proposePalette(
  accent: Oklch,
  tokens: readonly Token[],
): Record<string, ColorPair> | undefined {
  const defaults = readDefaults(tokens);
  const base = defaults?.get(ACCENT)?.light;
  if (defaults === undefined || base === undefined) return undefined;

  const scale = base.c > 0 ? accent.c / base.c : 0;
  const hue = Number(accent.h.toFixed(1));
  const theme = defaultTheme(tokens);

  const propose = (known: AccentDefault, side: ColorSide): string => {
    const { l, c } = known[side];
    // Thousandths, as the value is written, so what's checked is what ships.
    const color = {
      l,
      c: Math.floor(c * scale * 1000) / 1000,
      h: hue,
      alpha: 1,
    };
    const candidate = (): Theme => ({
      ...theme,
      [known.token.name]: {
        ...known.token.default,
        [side]: formatOklch(color),
      },
    });
    const pairs = reachedPairs(candidate(), theme, tokens, side);
    const isReadable = () =>
      contrastIssues(candidate(), tokens, "AA", { pairs, sides: [side] })
        .length === 0;
    while (color.c > 0 && !isReadable()) {
      color.c = Math.round(color.c * 1000 - 1) / 1000;
    }
    return formatOklch(color);
  };

  return Object.fromEntries(
    [...defaults.values()].map((known) => [
      known.token.name,
      { light: propose(known, "light"), dark: propose(known, "dark") },
    ]),
  );
}
