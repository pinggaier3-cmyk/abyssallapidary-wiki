/**
 * URL construction utilities.
 *
 * Centralizes all locale-prefix logic so components never hand-build URLs.
 * English (default locale) has no prefix; other locales are prefixed.
 */

import { defaultLocale, type Locale } from '~/i18n/routing';
import { siteUrl } from '~/config/site';
import { landingLinkEnabled } from '~/config/project';
import { slugifyTag } from './slugify-tag';

export { slugifyTag };

/** Build a path with the locale prefix applied (or none for default locale). */
export function localizePath(path: string, locale: Locale): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  // trailingSlash:'always' — every page URL ends with "/" (Cloudflare Pages
  // serves directory builds that way; canonical/sitemap/internal links must
  // match or every page 308s once for Google). Callers pass slash-free paths;
  // callers that already end with "/" are normalized, not double-slashed.
  const slashed = cleanPath === '/' ? '/' : `${cleanPath.replace(/\/+$/, '')}/`;
  if (locale === defaultLocale) return slashed;
  if (cleanPath === '/') return `/${locale}/`;
  return `/${locale}${slashed}`;
}

/**
 * Join the site domain onto an ALREADY-localized path — the single assembly
 * point for `${siteUrl}${path}` (absoluteUrl and languageAlternates both
 * delegate here, so domain-prefixing can't drift between them).
 */
function siteAbsolute(localizedPath: string): string {
  return `${siteUrl}${localizedPath}`;
}

/** Build an absolute URL (with domain) for a path + locale. */
export function absoluteUrl(path: string, locale: Locale): string {
  return siteAbsolute(localizePath(path, locale));
}

/**
 * Home URL for a locale. Demo builds serve the English wiki homepage at
 * /demo/ (the root `/` is the storefront gateway); after apply-template
 * flips landingLinkEnabled to false, the first branch is dead code and the
 * return value is byte-identical to the historical `localizePath('/', locale)`.
 * Single source of truth for the logo, language switcher, breadcrumbs,
 * BreadcrumbList JSON-LD, and homepage hreflang clusters.
 */
export function homeUrl(locale: Locale): string {
  if (landingLinkEnabled && locale === defaultLocale) return '/demo/';
  return localizePath('/', locale);
}

/** List page URL for a category + locale. e.g. localizeListPath('bosses', 'en') -> '/bosses' */
export function listPath(category: string, locale: Locale): string {
  return localizePath(`/${category}`, locale);
}

/** Article detail URL. e.g. detailPath('bosses', 'emberfang', 'en') -> '/bosses/emberfang' */
export function detailPath(category: string, slug: string, locale: Locale): string {
  return localizePath(`/${category}/${slug}`, locale);
}

/** Tag index URL for a locale. e.g. tagsPath('en') -> '/tags' */
export function tagsPath(locale: Locale): string {
  return localizePath('/tags', locale);
}

/**
 * Tag aggregation page URL. `tagSlug` must come from slugifyTag() so article
 * tag links and the route params always match.
 */
export function tagPath(tagSlug: string, locale: Locale): string {
  return localizePath(`/tags/${tagSlug}`, locale);
}

/** Recent-updates page URL for a locale. */
export function recentPath(locale: Locale): string {
  return localizePath('/recent', locale);
}

/**
 * Generate hreflang alternates for an article/category page.
 * Returns a list suitable for injection as <link rel="alternate"> tags.
 * x-default is NOT included here — BaseLayout derives it from the alternates.
 * Input contract differs from absoluteUrl(): `buildPath` must return an
 * ALREADY-localized path (callers pass localizePath/detailPath output), so
 * no second locale-prefix/slash pass happens here — domain joining itself
 * is shared via siteAbsolute().
 */
export function languageAlternates(
  buildPath: (locale: Locale) => string,
  locales: readonly Locale[],
): Array<{ hreflang: string; href: string }> {
  return locales.map((loc) => ({
    hreflang: loc,
    href: siteAbsolute(buildPath(loc)),
  }));
}

