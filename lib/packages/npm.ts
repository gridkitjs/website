import "server-only";
import { get } from "node:https";
import { PACKAGES } from "@/lib/packages";

/**
 * Release info comes from the npm registry rather than the changelog: a
 * changelog entry lands in gridkit before `pnpm release` publishes it, and
 * npm is what a reader can actually install. The registry is public and
 * unmetered, so this costs no GitHub quota.
 *
 * Versions move with deploys: production takes a release through its release
 * pull request, and the next site redeploys on every dev snapshot. So each
 * registry document is read once per server process, with `node:https`
 * rather than `fetch`. Next's fetch cache outlives a build (on Vercel, a
 * deployment too): a response cached without expiry would keep the first
 * version it saw, and one with an expiry would regenerate every page that
 * reads it on that interval.
 */
const REGISTRY_TIMEOUT_MS = 30_000;

export interface PackageRelease {
  version: string;
  releasedAt: Date;
}

/** The parts of the registry's package document read here. */
interface Packument {
  "dist-tags": { latest?: string };
  /** Publish time of every version, keyed by version. */
  time: Record<string, string>;
}

export function npmPackageName(slug: string): string {
  return `@gridkitjs/${slug}`;
}

/** The package's page on npmjs.com, or one version's page when `version` is given. */
export function npmPackageUrl(slug: string, version?: string): string {
  const url = `https://www.npmjs.com/package/${npmPackageName(slug)}`;
  return version ? `${url}/v/${version}` : url;
}

/** The JSON at `url`; rejects on any status but 200, a network error or a timeout. */
function getJson(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const request = get(
      url,
      { headers: { Accept: "application/json" }, timeout: REGISTRY_TIMEOUT_MS },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`status ${String(res.statusCode)}`));
          return;
        }
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk: string) => {
          body += chunk;
        });
        res.on("error", reject);
        res.on("end", () => {
          try {
            resolve(JSON.parse(body));
          } catch (error) {
            reject(error);
          }
        });
      },
    );
    request.on("timeout", () => request.destroy(new Error("timed out")));
    request.on("error", reject);
  });
}

/**
 * A package's registry document, or `null` when the registry can't supply
 * it (never published, outage, network error). Release info only decorates
 * a page, so a failure is logged and the page renders without it rather
 * than failing.
 */
async function readPackument(slug: string): Promise<Packument | null> {
  const url = `https://registry.npmjs.org/${npmPackageName(slug)}`;
  try {
    return (await getJson(url)) as Packument;
  } catch (error) {
    console.error(`[npm] Request for ${url} failed: ${String(error)}`);
    return null;
  }
}

/** This process's registry reads, by slug. A failed read is dropped, so the next page tries again. */
const packuments = new Map<string, Promise<Packument | null>>();

function fetchPackument(slug: string): Promise<Packument | null> {
  let packument = packuments.get(slug);
  if (!packument) {
    packument = readPackument(slug);
    packuments.set(slug, packument);
    void packument.then((result) => {
      if (result === null) packuments.delete(slug);
    });
  }
  return packument;
}

function releaseOf(
  packument: Packument,
  version: string,
): PackageRelease | null {
  const time = packument.time[version];
  return time ? { version, releasedAt: new Date(time) } : null;
}

/** The version npm installs by default (`dist-tags.latest`) and when it was published. */
export async function getLatestRelease(
  slug: string,
): Promise<PackageRelease | null> {
  const packument = await fetchPackument(slug);
  const latest = packument?.["dist-tags"].latest;
  return packument && latest ? releaseOf(packument, latest) : null;
}

/** When `version` was published to npm, or `null` if it hasn't been (yet). */
export async function getReleaseDate(
  slug: string,
  version: string,
): Promise<Date | null> {
  const packument = await fetchPackument(slug);
  return packument ? (releaseOf(packument, version)?.releasedAt ?? null) : null;
}

/** The latest release of every package in `PACKAGES`, keyed by slug; one npm can't supply is left out. */
export async function getLatestReleases(): Promise<
  Record<string, PackageRelease>
> {
  const releases = await Promise.all(
    PACKAGES.map(
      async ({ slug }) => [slug, await getLatestRelease(slug)] as const,
    ),
  );
  return Object.fromEntries(
    releases.filter(
      (entry): entry is readonly [string, PackageRelease] => entry[1] !== null,
    ),
  );
}
