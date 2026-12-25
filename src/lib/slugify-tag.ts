/**
 * Tag URL slug — import-free so astro.config.ts can load it at config time,
 * before the `~` vite alias exists. `src/lib/url.ts` re-exports this as the
 * public slugifyTag used by pages and tests.
 *
 * ASCII-safe tags ("Boss Guide" → "boss-guide") get the slugified form.
 * Anything that still contains a character outside [a-z0-9-] AFTER folding
 * takes the raw path wholesale — a partial ASCII strip would COLLAPSE
 * distinct tags onto one /tags/ page ('Roblox 焰牙' and 'Roblox 攻略' both
 * strip to 'roblox-'; '焰牙 攻略' strips to just '-').
 */
export function slugifyTag(tag: string): string {
  const folded = tag
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-');
  // Raw path (CJK etc.): Astro writes params to disk verbatim, so a
  // percent-encoded value here becomes a literal '%E7...' directory that
  // only serves at the double-encoded URL, while every in-page link points
  // at the single-encoded form (404). The raw tag builds a raw-named
  // directory that both URL forms resolve to. Returning tag.trim() — never
  // the folded husk — keeps distinct non-ASCII tags distinct and the
  // function idempotent. (Only a blank tag can still yield '' here; the
  // route-level `if (slug)` guards skip it.)
  if (/[^a-z0-9-]/.test(folded)) return tag.trim();
  return folded;
}
