/**
 * Tag-page index rules.
 *
 * A tag carried by only one published article produces a near-duplicate of
 * that article (same cover, title, and description) and can compete with the
 * core page in Search Console. Those URLs stay reachable for humans and
 * internal links, but they render `noindex, follow` and stay out of the
 * sitemap.
 *
 * A tag slug that equals a dedicated article slug (e.g. `/tags/corruption/`
 * vs `/mechanics/corruption/`) is the same collision even when two or more
 * articles share the tag — Search Console showed the 2-article corruption
 * tag taking impressions from the guide. Tags that do not match an article
 * slug, such as `/tags/story/`, stay indexable. Core tools / stones /
 * mechanics / endings article URLs are never covered by these rules.
 */
export const THIN_TAG_ARTICLE_MAX = 1;

export function isThinTagPage(articleCount: number): boolean {
  return articleCount <= THIN_TAG_ARTICLE_MAX;
}

/** True when `/tags/<tagSlug>/` would compete with a core article of the same slug. */
export function tagSlugMatchesArticleSlug(
  tagSlug: string,
  articleSlugs: ReadonlySet<string>,
): boolean {
  return Boolean(tagSlug) && articleSlugs.has(tagSlug);
}

export function shouldNoindexTagPage(
  articleCount: number,
  tagSlug: string,
  articleSlugs: ReadonlySet<string>,
): boolean {
  return isThinTagPage(articleCount) || tagSlugMatchesArticleSlug(tagSlug, articleSlugs);
}
