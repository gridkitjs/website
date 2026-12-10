"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/components/ui/cn";
import { WarningIcon } from "@/components/ui/icons";
import type { ContrastIssue } from "@/lib/theme-builder/contrast";
import { tokenLabel } from "@/lib/theme-builder/manifest";

interface ContrastIssuesProps {
  issues: readonly ContrastIssue[];
  className?: string;
}

/** Contrast pairs that fall short, one line each with its ratio. */
export function ContrastIssues({ issues, className }: ContrastIssuesProps) {
  const t = useTranslations("themeBuilder.controls");

  return (
    <ul className={cn("space-y-1", className)}>
      {issues.map(({ side, foreground, background, ratio, minimum }) => (
        <li
          key={`${side} ${foreground} ${background}`}
          className="text-site-warning flex gap-1.5 text-xs"
        >
          <WarningIcon className="mt-px size-3.5 shrink-0" />
          {t("contrast.issue", {
            side: t(`fields.${side}`),
            foreground: tokenLabel(foreground),
            background: tokenLabel(background),
            ratio: ratio.toFixed(2),
            minimum,
          })}
        </li>
      ))}
    </ul>
  );
}
