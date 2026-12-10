# Docs pipeline (`lib/docs/`)

Fetches, renders and caches the docs that live in the sibling `gridkit` repo.
`lib/changelog/` has the same shape, for `CHANGELOG.md` files instead of
`docs/*.mdx`, and reads the same manifest, so this file covers it too. Why
there is no docs content here is summarised in the root
[Relationship to the `gridkit` repo](../../AGENTS.md#relationship-to-the-gridkit-repo)
section.

## The manifest

- `gridkit`'s `docs-preview` workflow runs on every push to `main`
  touching `packages/*/docs/**`, `packages/*/CHANGELOG.md` or
  `packages/*/package.json`. It builds `docs-manifest.json` (every page's
  frontmatter, every `_meta.json`, every page and changelog as its body or
  the git blob SHA to fetch it by, and each file's last commit date) and
  commits it to the orphan `docs-meta-next` branch, the next site's.
  gridkit's release workflow commits production's to `docs-meta`.
- `lib/docs/manifest.ts` fetches that file in **one request**, through the
  GitHub contents API (`lib/docs/github.ts`) with the raw media type. The
  first of these that is set picks where it reads (see `.env.example`):

  | Source               | Set by                  | Reads                                                                                                    |
  | -------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------- |
  | `DOCS_MANIFEST_FILE` | Local previews only     | A file on disk, see the last bullet.                                                                     |
  | `DOCS_MANIFEST_REF`  | The next site, previews | A branch or any ref: `docs-meta-next` on next.gridkitjs.com, `docs-meta-<branch>` to preview a branch.   |
  | `gridkit.json`       | Production, by default  | `docsManifest`, a `docs-meta` commit SHA. Docs on gridkitjs.com change only when a PR changes this file. |

  The release workflow (`gridkit-release.yml`) writes the release's
  `manifestSha` into `gridkit.json` in the PR it opens when gridkit
  releases, so production's docs move with its `@gridkitjs/*` versions
  (see [How production moves](../../AGENTS.md#how-production-moves)).
  Edit it by hand only to move production's docs to another `docs-meta`
  commit. The build logs the source it read
  (`[docs] Reading docs-manifest.json at <ref>`), once per worker.

- The fetch goes through Next's `fetch` cache without expiry, so no page
  inherits a revalidation interval from it. At a commit SHA it is
  untagged, since that content can't change and a new pin is a new URL; at
  a branch it is tagged `docs-content` and changes only through the
  webhook below. Vercel keeps the fetch cache across deployments, so don't
  count on a redeploy of the next site to refresh its docs. Locally the
  cache lives in `.next/cache/fetch-cache`: delete it to read a newer
  manifest at a branch. The API isn't behind a CDN, unlike
  raw.githubusercontent.com, so a refetch right after a push can't cache
  the previous revision. The docs tree, the changelog and the footer's
  "Docs synced" line all read it. `cacheComponents` is off, so this is the
  `fetch`-cache model, not `use cache`.
- The manifest is an index, `schemaVersion` 2: it leaves every page and
  changelog body out, unless gridkit built it with `--inline-bodies`, and
  gives each its `blobSha`. `getDocsManifest()` returns it with every body
  in place, so the docs tree, the changelog and the search index read
  `body` however it got there.

  The loader fetches the missing bodies through `fetchBlob`
  (`lib/docs/github.ts`: GitHub's blobs API with the raw media type, a few
  at a time per process, under GitHub's limit on concurrent requests),
  strips a page's frontmatter as gridkit's builder does, and keeps a
  changelog whole. A blob SHA is the hash of its content, so each body is
  cached without expiry or tag: a cold build fetches about 160 blobs, later
  renders read them from the cache, and after the webhook below only a body
  whose SHA changed is fetched again. Any other `schemaVersion` is logged
  as an error and falls back to the per-file path below.

- While no manifest is published (a 404), `lib/docs/source.ts` and
  `lib/changelog/source.ts` fall back, with a logged warning, to the old
  per-file path: the repo tree for `DOCS_GITHUB_BRANCH`, then each file from
  raw.githubusercontent.com, ~57 requests per render and no last-updated
  dates. The fallback is temporary; remove it once the manifest has been
  live for a while.
- `app/api/revalidate-docs` is the on-demand hook: gridkit's
  `docs-preview` workflow POSTs `{ ref, sha, manifestSha, ts }` here from a
  daily scheduled run when `docs-meta-next` has a new commit (or at once,
  when run by hand on `main`), HMAC-SHA256-signed in
  `X-Hub-Signature-256` with `DOCS_REVALIDATE_SECRET` (which must match on
  both sides). A request whose `ts` (Unix seconds) is more than five
  minutes from the server's clock gets a 401, so a captured request can't
  be replayed; the Action's retries resend the same `ts`, so they must land
  inside that window too. A valid one calls
  `revalidateTag("docs-content", { expire: 0 })`: the manifest is fetched
  again, then only the bodies whose blob SHA changed, and each page renders
  again on its next visit. So a doc or changelog edit reaches the next site
  within a day without redeploying it. Production reads a pinned commit,
  whose content only changes with a deploy of a new `gridkit.json`.
- `scripts/check-manifest-tags.mjs` holds the manifest to the
  [component map](#the-mdx-component-map). It reads the manifest the build
  reads, by the same precedence and with the index's page bodies
  fetched the same way, at most four at a time (`readDocsManifest` in
  `scripts/lib/docs-manifest.mjs`; `check-feature-slugs.mjs` needs only
  the pages' paths, so it reads the index as published, through
  `readDocsIndex`), collects every PascalCase tag in every page body,
  ignoring fenced code, code spans and comments as `gridkit`'s
  `scripts/check-mdx-tags.mjs` does, and fails with the page and tag of any
  tag missing from `public/mdx-tags.json`. CI runs it after the build
  ("Check manifest tags are registered"), so a release PR whose docs name a
  live example this site lacks fails until the example lands. Run it by
  hand after `npm run build` or `node scripts/export-mdx-tags.mjs`.
- To preview gridkit docs before pushing them, build a manifest locally
  (`node scripts/build-docs-manifest.mjs <path> --inline-bodies` in `gridkit`) and point
  `DOCS_MANIFEST_FILE` at it; this site then reads that file instead of
  GitHub. Local only, never on Vercel. The file must carry its bodies
  (built with `--inline-bodies`): a body it leaves out is fetched from
  GitHub by blob SHA, and an unpushed file's blob isn't there.

## Versions and dates

- Package versions and release dates come from the npm registry, not the
  manifest: `lib/packages/npm.ts` reads
  `registry.npmjs.org/@gridkitjs/<pkg>` for each package in `PACKAGES`
  (one request each, no auth) for the changelog pages, the changelog
  index, the docs sidebar and the home page. Versions move with deploys:
  production's with the release pull request, the next site's with every
  snapshot. Each document is read once per server process, with
  `node:https` rather than `fetch`, because Next's fetch cache outlives a
  build (on Vercel, a deployment too): cached without expiry, a release
  would never show; with an expiry, every page reading it would regenerate
  on that interval. A registry failure is logged and the page renders
  without the version rather than failing; the next page retries it.
- `main` takes released `@gridkitjs/*` versions only, as caret ranges,
  through the release pull request; the `development` branch, behind
  next.gridkitjs.com, tracks the `dev` snapshots, which
  `gridkit-snapshot.yml` installs as exact pins (see
  [Channels](../../AGENTS.md#channels)).
  `scripts/check-release-deps.mjs` fails on a prerelease version (one with
  a `-` after `major.minor.patch`) in `package.json` or the lockfile, and
  CI runs it on pull requests into `main` only ("Check gridkit versions are
  releases").
- Per-page "Last updated", JSON-LD `dateModified` and sitemap
  `lastModified` all come from the manifest's per-file commit dates; nothing
  calls GitHub's commits API.

## The docs tree and search index

- `lib/docs/source.ts` turns the manifest into a `DocsTree`: one
  section per package, ordered by that package's `docs/_meta.json`
  (`order` array), with subfolders becoming groups. A package's
  `docs/overview.mdx` becomes the section root (`/docs/react`, not
  `/docs/react/overview`), and its title is composed here as
  `"<Section title> overview"` ("React overview") whatever its frontmatter
  says, since every package titles that file "Overview".
- The docs search index, `/api/search-index`, derives from `getDocsTree()`
  in `lib/docs/search-index.ts`, so it is prerendered and refreshed with
  the pages, and like them has no `revalidate`. It holds a record per page
  and per h2/h3 section: titles, a 200-character snippet of prose (code
  fences left out, JSX tags reduced to their text) and `terms`, the
  identifiers from inline code and first table columns. No page body ships.

**A doc page never gets bundled here.** If a page is missing or stale, the
fix is in `gridkit`'s `packages/*/docs/`, or in the cache config here — never
by adding local `.mdx` files to this repo.

## The MDX component map

Because content lives elsewhere, doc pages can reference components and
copy the two repos share by convention rather than by import — e.g.
`<Kbd>` (see below) is written directly into `.mdx` in `gridkit` and must
stay registered in this repo's MDX component map (`lib/docs/mdx.tsx`) for
it to render. Renaming or removing a component from that map is a breaking
change for every doc page that uses it; grep `gridkit`'s `packages/*/docs/`
before doing either.

### New MDX-exposed components

A new doc-content primitive like `<Kbd>` is registered in exactly one
place — `mdxComponents` in `lib/docs/mdx.tsx`. Adding the component file
without registering it there means `.mdx` content using it renders the
placeholder below instead. Live examples are the exception: they reach
`mdxComponents` through `...exampleTags`, generated from their files (see
[components/live-examples/AGENTS.md](../../components/live-examples/AGENTS.md)).

`npm run build` first runs `scripts/export-mdx-tags.mjs` (`prebuild`),
which reads that object's capitalised keys, plus the example tags from
`lib/docs/example-sources.generated.ts`, and writes
`public/mdx-tags.json`, served at `/mdx-tags.json`. `gridkit`'s docs check
fetches it from the deployed site and fails on any tag the docs use that
isn't listed; this repo's `scripts/check-manifest-tags.mjs` checks the
manifest it renders against the same file (see
[The manifest](#the-manifest)). It is a build output, so it is gitignored;
run the script by hand to see it locally.

### Unregistered tags

MDX fails the whole page on a component it isn't given. So `DocContent`
runs `remarkUnregisteredTags` (`lib/docs/remark-unregistered-tags.ts`),
which renames every PascalCase tag missing from `mdxComponents` to
`UnregisteredTag`, dropping its props and children, and logs
`[mdx] <Tag> is not registered in the MDX component map` once per tag per
server process. `UnregisteredTag` renders `PendingExample`
(`components/docs/PendingExample.tsx`): a muted, dashed box reading "This
example is on its way." (`docs.content.example.pending`), inline when the
tag sat inside a paragraph. It is passed to MDX beside `mdxComponents`,
not in it, so it never appears in `mdx-tags.json`. It is a safety net, for
previews and the next site: the manifest tag check keeps an unregistered
tag out of production.

### Doc-content primitives

The primitives in `components/docs/` give authors what they used to fake
with headings. next-mdx-remote runs with `blockJS: true`, so every prop is
a string — a flag is `dev="true"`, never `dev={true}`:

- `<Callout type="note|tip|warning|breaking" title="…">` — a boxed aside;
  children are the content. `type` defaults to `note` (so does an unknown
  one); without `title` the heading is the type's label, from
  `messages/en/docs.json` (`content.callout`) like other site chrome.
- `<PackageInstall pkg="@gridkitjs/react @gridkitjs/theme-tailwind" dev="true" />`
  — the install command with npm/pnpm/yarn/bun tabs and a copy button.
  The choice is shared by every block and kept in
  `localStorage["gk-pm"]` (`usePackageManager`); `dev` is optional.
- `<Since v="0.12.0" pkg="react" />` — an inline "since version" badge;
  `pkg` (the package without its scope) is optional.
- `<LinkCards>` holding `<LinkCard href="/docs/…" title="…" description="…" />`
  — a two-column grid of link cards, e.g. a page's next steps.
  `description` is optional; `href` routes like a prose link.

### Code fences

Code fences take meta after the language, forwarded to `Pre` by
`lib/docs/rehype-code-meta.ts` and read by `parseFenceMeta` in `mdx.tsx`:
`title="App.tsx"` (a title bar), `{1,3-5}` (highlight lines),
`showLineNumbers`, and `wrap` (lines start wrapped). In the code itself,
Shiki's notation comments `// [!code highlight]`, `// [!code ++]`,
`// [!code --]` and `// [!code focus]` mark single lines; they are
stripped from the output and from what the copy button copies, which
also leaves out removed diff lines. `CodeFrame` adds a wrap toggle beside
the copy button whenever a line overflows. The line styles live in
`globals.css` under `.code-block`.

### Internal links inside MDX

Internal links inside MDX must go through `next-intl`'s `Link` (see
`DocLink` in `components/docs/`, behind both the `A` override and
`LinkCard`) so they carry the current locale prefix. In-page `#anchor`
and relative links get a plain `<a>` in the same tab; only `http(s)://`
links open a new tab.

### `<Kbd>` convention

Reference actual key presses with `<Kbd>` — `<Kbd>Ctrl</Kbd>+<Kbd>A</Kbd>`,
not backtick text like `` `Ctrl+A` ``. It's globally available in rendered
docs via the MDX component map (`components/ui/Kbd.tsx`), so `.mdx` content
needs no import. Reserve it for keys, not mouse actions worded with "click"
or "drag".

## Server-only modules

The `"server-only"` import rule, which covers `github.ts` and `source.ts`,
is in the root [Standards](../../AGENTS.md#standards) section.
