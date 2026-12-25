/**
 * Thin tag-page rule.
 *
 * A tag carried by only one published article produces a near-duplicate of
 * that article (same cover, title, and description) and can compete with the
 * core page in Search Console. Those URLs stay reachable for humans and
 * internal links, but they render `noindex, follow` and stay out of the
 * sitemap. Core tools / stones / mechanics / endings pages are never covered
 * by this rule.
 */
export const THIN_TAG_ARTICLE_MAX = 1;

export function isThinTagPage(articleCount: number): boolean {
  return articleCount <= THIN_TAG_ARTICLE_MAX;
}
