import { buildSearchIndex } from "@/lib/docs/search-index";

/**
 * The docs search index, prerendered like a docs page from the same
 * `getDocsTree()`, so whatever refreshes the docs pages (a deploy, or the
 * revalidation webhook on a site reading a branch) refreshes it too.
 */
export const dynamic = "force-static";

export async function GET() {
  return Response.json(await buildSearchIndex());
}
