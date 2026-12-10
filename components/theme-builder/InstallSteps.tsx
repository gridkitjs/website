"use client";

import { useTranslations } from "next-intl";
import { PlainCodeBlock } from "@/components/code/PlainCodeBlock";
import { PackageInstall } from "@/components/docs/PackageInstall";
import { THEME_FILE_NAME } from "@/lib/theme-builder/css";
import {
  FLAVOURS,
  stylesheetImports,
  type Flavour,
  type StylesheetScope,
} from "@/lib/theme-builder/stylesheets";

interface InstallStepsProps {
  flavour: Flavour;
  scope: StylesheetScope;
}

/**
 * How to use the theme file with one of the theme's stylesheets: the grid's,
 * which styles forms too, or the forms one alone.
 */
export function InstallSteps({ flavour, scope }: InstallStepsProps) {
  const t = useTranslations("themeBuilder.output.steps");
  const { pkg } = FLAVOURS[flavour];
  const entry = [...stylesheetImports(flavour, scope), `./${THEME_FILE_NAME}`]
    .map((path) => `@import "${path}";`)
    .join("\n");

  return (
    <ol className="marker:text-site-ink-muted list-decimal space-y-4 pl-5 text-sm">
      <li>
        <p className="text-site-ink mb-2">{t("install", { pkg })}</p>
        <PackageInstall pkg={pkg} className="my-0" />
      </li>
      <li>
        <p className="text-site-ink mb-2">
          {t("import", { file: THEME_FILE_NAME })}
        </p>
        <PlainCodeBlock code={entry} title="src/index.css" />
      </li>
    </ol>
  );
}
