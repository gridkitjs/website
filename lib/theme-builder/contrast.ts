import { contrastRatio, parseOklch, type Oklch } from "./color.ts";
import { COLOR_SIDES, type ColorSide, type Token } from "./manifest.ts";
import { resolvedColor } from "./resolve.ts";
import type { Theme } from "./theme.ts";

/**
 * What a pair's foreground is: text, held to the body-text minimum, or a
 * graphic (an icon, a control's edge), held to the non-text one.
 */
export type ContrastKind = "text" | "graphic";

export interface ContrastPair {
  foreground: string;
  background: string;
  kind: ContrastKind;
}

function pairsOf(
  kind: ContrastKind,
  list: readonly (readonly [string, string])[],
): ContrastPair[] {
  return list.map(([foreground, background]) => ({
    foreground: `--gridkit-${foreground}`,
    background: `--gridkit-${background}`,
    kind,
  }));
}

/**
 * The pairs a theme has to keep apart, the ones the theme package holds its
 * presets to. Text: the menus' text on their background, text in
 * `accent-fg` on the accent, a choice list's text on its active option, a
 * calendar's chosen day and the days inside a chosen range, a date field's
 * focused segment and an empty segment's placeholder, a chosen card, a
 * pressed toggle, a segmented control's track and a drop zone with files
 * over it, and secondary text on every background it sits on. Graphics: a
 * form control's border on its background and on a read-only box's muted
 * surface, a switch's track when off, a drop zone's border, and the
 * severity colours of messages' icons and invalid borders.
 */
export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  ...pairsOf("text", [
    ["fg", "surface"],
    ["accent-fg", "accent"],
    ["fg", "forms-option-active-bg"],
    ["forms-picker-selected-fg", "forms-picker-selected-bg"],
    ["fg", "forms-calendar-range-bg"],
    ["forms-segment-active-fg", "forms-segment-active-bg"],
    ["forms-segment-placeholder-color", "forms-control-bg"],
    ["fg-muted", "surface"],
    ["fg-muted", "surface-muted"],
    ["fg-muted", "selected"],
    ["fg", "forms-card-selected-bg"],
    ["fg-muted", "forms-card-selected-bg"],
    ["fg", "forms-toggle-pressed-bg"],
    ["fg", "forms-segmented-bg"],
    ["fg", "forms-drop-zone-active-bg"],
    ["fg-muted", "forms-drop-zone-active-bg"],
    ["fg-muted", "forms-chip-bg"],
  ]),
  ...pairsOf("graphic", [
    ["forms-control-border", "forms-control-bg"],
    ["forms-control-border", "surface-muted"],
    ["forms-switch-track-bg", "surface"],
    ["forms-drop-zone-border", "forms-control-bg"],
    ["error", "surface"],
    ["warning", "surface"],
    ["info", "surface"],
    ["success", "surface"],
  ]),
];

/**
 * The minimum ratios at each level the builder checks: WCAG's for body
 * text, AA (which the presets meet) and AAA (which High contrast meets),
 * and for graphics 3:1 (WCAG 1.4.11), raised to text's AA minimum at AAA,
 * as the theme package raises it for High contrast.
 */
export const CONTRAST_LEVELS = {
  AA: { text: 4.5, graphic: 3 },
  AAA: { text: 7, graphic: 4.5 },
} as const satisfies Record<string, Record<ContrastKind, number>>;

export type ContrastLevel = keyof typeof CONTRAST_LEVELS;

/** Reads a colour value with no tokens left in it, if it can. */
export type ColorReader = (value: string) => Oklch | undefined;

export interface ContrastIssue {
  side: ColorSide;
  foreground: string;
  background: string;
  ratio: number;
  /** The ratio it falls short of. */
  minimum: number;
}

export interface ContrastCheckOptions {
  /**
   * Reads each colour once its tokens are written out; a pair with a colour
   * it can't read isn't checked. The default reads only `oklch()`, which
   * needs no browser.
   */
  readColor?: ColorReader;
  /** The pairs to check; every pair by default. */
  pairs?: readonly ContrastPair[];
  /** The sides to check; both by default. */
  sides?: readonly ColorSide[];
}

/** The pairs of `theme` below their minimum at `level`, light side first. */
export function contrastIssues(
  theme: Theme,
  tokens: readonly Token[],
  level: ContrastLevel,
  {
    readColor = parseOklch,
    pairs = CONTRAST_PAIRS,
    sides = COLOR_SIDES,
  }: ContrastCheckOptions = {},
): ContrastIssue[] {
  return sides.flatMap((side) => {
    const colorOf = (name: string) => {
      const value = resolvedColor(theme, tokens, name, side);
      return value === undefined ? undefined : readColor(value);
    };
    return pairs.flatMap(({ foreground, background, kind }) => {
      const front = colorOf(foreground);
      const behind = colorOf(background);
      if (front === undefined || behind === undefined) {
        return [];
      }
      const ratio = contrastRatio(front, behind);
      const minimum = CONTRAST_LEVELS[level][kind];
      return ratio < minimum
        ? [{ side, foreground, background, ratio, minimum }]
        : [];
    });
  });
}
