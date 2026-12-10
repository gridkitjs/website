"use client";

import { useState } from "react";
import type { Density } from "@gridkitjs/forms";
import { useTranslations } from "next-intl";
import { cn } from "@/components/ui/cn";
import { COLOR_SIDES, type ColorSide } from "@/lib/theme-builder/manifest";
import { PreviewForm } from "./PreviewForm";
import { PreviewGrid } from "./PreviewGrid";
import { SegmentedControl } from "./SegmentedControl";

/** The grid's classes that pin it, and its menus, to one palette. */
export const PALETTE_CLASSES = {
  light: "gridkit-light",
  dark: "gridkit-dark",
} as const satisfies Record<ColorSide, string>;

const VIEWS = ["grid", "form", "both"] as const;

type View = (typeof VIEWS)[number];

const DENSITIES = [
  "compact",
  "standard",
  "comfortable",
] as const satisfies readonly Density[];

/**
 * The theme on a grid and a form, twice: one frame pinned to each palette
 * with `.gridkit-light` and `.gridkit-dark`, so the site's theme toggle
 * moves neither; menus and popups opened in a frame carry its class too.
 * The frames sit side by side once the preview is wide enough for both,
 * and one at a time, picked by a toggle, below that. Each takes its
 * palette's surface and text colour, as an app's page would, since cells
 * and labels inherit the text colour.
 *
 * Which of the grid and the form show, and the form's density, are the
 * preview's own: they are not part of the theme, so they stay out of the
 * URL hash and the theme file.
 */
export function ThemePreview() {
  const t = useTranslations("themeBuilder.preview");
  const [shown, setShown] = useState<ColorSide>("light");
  const [view, setView] = useState<View>("both");
  const [density, setDensity] = useState<Density>("standard");

  return (
    <section aria-labelledby="theme-preview" className="@container min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2
          id="theme-preview"
          className="text-site-ink text-lg font-semibold tracking-tight"
        >
          {t("heading")}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            label={t("view")}
            options={VIEWS.map((option) => ({
              value: option,
              label: t(`views.${option}`),
            }))}
            value={view}
            onChange={setView}
          />
          {view !== "grid" && (
            <SegmentedControl
              label={t("density")}
              options={DENSITIES.map((option) => ({
                value: option,
                label: t(`densities.${option}`),
              }))}
              value={density}
              onChange={setDensity}
            />
          )}
          <SegmentedControl
            label={t("mode")}
            options={COLOR_SIDES.map((side) => ({
              value: side,
              label: t(side),
            }))}
            value={shown}
            onChange={setShown}
            className="@4xl:hidden"
          />
        </div>
      </div>
      <div className="grid gap-4 @4xl:grid-cols-2">
        {COLOR_SIDES.map((side) => (
          <figure
            key={side}
            className={cn(
              "border-site-line rounded-site overflow-hidden border",
              side !== shown && "hidden @4xl:block",
            )}
          >
            <figcaption className="text-site-ink-muted border-site-line bg-site-surface border-b px-3 py-1.5 text-xs font-medium">
              {t(side)}
            </figcaption>
            <div
              className={cn(
                PALETTE_CLASSES[side],
                "bg-gridkit-surface text-gridkit-fg space-y-8 p-3",
              )}
            >
              {view !== "form" && (
                <PreviewGrid
                  label={t(`gridLabel.${side}`)}
                  toolbarLabel={t("toolbarLabel")}
                />
              )}
              {view !== "grid" && (
                <PreviewForm
                  label={t(`form.label.${side}`)}
                  density={density}
                />
              )}
            </div>
          </figure>
        ))}
      </div>
    </section>
  );
}
