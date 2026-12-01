import type { CountryCode } from "../../config/countries";

/**
 * Newsroom Data Cache policy. Parsed CMS values are cached for 60 seconds per
 * market, endpoint and query (the CMS sends max-age=60 too). Every newsroom
 * entry of a market carries one tag, so a CMS webhook expires that market's
 * whole newsroom at once: an article can appear in its category, the All and
 * Videos collections, other articles' related lists, the category counts and
 * the sitemap, and a partial expiry could leave any of those stale.
 */
export const NEWSROOM_CACHE_SECONDS = 60;
export const NEWSROOM_CACHE_KEY = "cms-newsroom-v1";
export const newsroomCacheTag = (market: CountryCode) => `cms-newsroom:${market}`;
