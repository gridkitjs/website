/**
 * Which packages the site pulls content for, and in what order they appear
 * in nav — a website concern shared by both docs and changelog, so it lives
 * in one place rather than drifting between two copies.
 *
 * `scripts/check-feature-slugs.mjs` reads this file too, so it must not
 * import anything.
 */

/** The parts of GridKit a package belongs to, in the order nav lists them. */
export const PACKAGE_CATEGORIES = ["grid", "forms"] as const;

export type PackageCategory = (typeof PACKAGE_CATEGORIES)[number];

export interface PackageInfo {
  slug: string;
  /** Which heading the package is listed under; labels are `common.packageCategories`. */
  category: PackageCategory;
  /** Docs nav title; defaults to the slug title-cased ("theme-tailwind" → "Theme Tailwind"). */
  title?: string;
  /**
   * The meta description of the package's docs overview (`/docs/<slug>`),
   * written for search results. The overview's own frontmatter description
   * still shows on the page.
   */
  description: string;
}

export const PACKAGES: PackageInfo[] = [
  {
    slug: "react",
    category: "grid",
    description:
      "The GridKit DataGrid for React: render your rows, then turn on sorting, filtering, grouping, selection and export with props.",
  },
  {
    slug: "core",
    category: "grid",
    description:
      "GridKit's framework-agnostic grid logic in plain TypeScript: columns, sorting, filtering, grouping, paging, selection and a headless controller.",
  },
  {
    slug: "dom",
    category: "grid",
    title: "DOM",
    description:
      "Browser behaviours shared by GridKit renderers: pointer gestures, focus, observers, virtualization, overlays, the clipboard and printing.",
  },
  {
    slug: "theme-tailwind",
    category: "grid",
    description:
      "GridKit's Tailwind CSS stylesheet: palette tokens, dark mode and the styles for every part of the data grid and the form inputs.",
  },
  {
    slug: "theme-css",
    category: "grid",
    title: "Theme CSS",
    description:
      "GridKit's plain CSS stylesheet for apps without Tailwind: palette tokens, dark mode and the styles for every part of the data grid and the form inputs.",
  },
  {
    slug: "export-xlsx",
    category: "grid",
    title: "Export XLSX",
    description:
      "Export a GridKit grid to Excel: typed numbers and dates, column formats and widths, a frozen header and grouped outlines.",
  },
  {
    slug: "forms",
    category: "forms",
    description:
      "GridKit form inputs for React: text, numbers, dates, ranges and choices, with form and field structure, styled by the grid's themes.",
  },
  {
    slug: "forms-core",
    category: "forms",
    description:
      "The framework-free logic behind GridKit form inputs: values and drafts, input events, parsing, validation and messages, with no DOM.",
  },
  {
    slug: "forms-dom",
    category: "forms",
    title: "Forms DOM",
    description:
      "Browser behaviours for GridKit form inputs: the text-input pipeline, stepping, toggles, list boxes, comboboxes, dialogs and Enter navigation.",
  },
  {
    slug: "forms-lookup",
    category: "forms",
    description:
      "The GridKit lookup input: type a code, resolve it to a record, show its description fields, or pick it from a grid.",
  },
  {
    slug: "forms-react-hook-form",
    category: "forms",
    title: "Forms React Hook Form",
    description:
      "Bind GridKit form inputs to react-hook-form: value, change, blur, errors and focus, with unreadable text blocking the submit.",
  },
  {
    slug: "forms-tanstack-form",
    category: "forms",
    title: "Forms TanStack Form",
    description:
      "Bind GridKit form inputs to TanStack Form: value, change, blur, errors and focus, with unreadable text blocking the submit.",
  },
];

/** `items` split by category, in `PACKAGE_CATEGORIES` order, without the empty ones. */
export function groupByCategory<T extends { category: PackageCategory }>(
  items: readonly T[],
): { category: PackageCategory; items: T[] }[] {
  return PACKAGE_CATEGORIES.map((category) => ({
    category,
    items: items.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);
}
