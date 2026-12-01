import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { unstable_cache } from "next/cache";
import { randomUUID } from "node:crypto";
import type { CountryCode } from "../../config/countries";
import { assertMarket } from "../cms-blog/urls";
import {
  NEWSROOM_CACHE_KEY,
  NEWSROOM_CACHE_SECONDS,
  newsroomCacheTag,
} from "./cache-policy";
import { isSlug } from "./urls";
import {
  parseCards,
  parseCategories,
  parseCategory,
  parseCategoryList,
  parseCollectionList,
  parseDetail,
  parseLocation,
  parseSlugs,
} from "./validation";
import type {
  NewsroomCard,
  NewsroomCategories,
  NewsroomCategory,
  NewsroomCategoryList,
  NewsroomCollection,
  NewsroomDetail,
  NewsroomList,
  NewsroomLocation,
  NewsroomSlug,
  NewsroomWhen,
} from "./types";

/** The CMS could not be reached, answered an error or sent something unreadable. */
export class NewsroomRequestError extends Error {
  constructor(public readonly status?: number) {
    super("CMS newsroom is temporarily unavailable");
    this.name = "NewsroomRequestError";
  }
}
class MissingNewsroomValue extends Error {}

// Same rules as the Blog client (src/lib/cms-blog/client.ts): cache parsed
// public values, never HTTP responses, so errors and invalid payloads can't
// become cache entries; never persist a 404, so a newly published article or
// category works immediately; keep request APIs outside the cache scope.
function newsroomCache<Args extends unknown[], Result>(
  endpoint: string,
  load: (market: CountryCode, ...args: Args) => Promise<Result>
) {
  return cache(async (market: CountryCode, ...args: Args): Promise<Result> => {
    assertMarket(market);
    await connection();
    const base = apiBase().href;
    const identity = JSON.stringify([
      base,
      market,
      endpoint,
      args.map((value) => [typeof value, value]),
    ]);
    try {
      return await unstable_cache(
        async () => {
          const result = await load(market, ...args);
          if (result === null) throw new MissingNewsroomValue();
          return result;
        },
        [NEWSROOM_CACHE_KEY, identity],
        { revalidate: NEWSROOM_CACHE_SECONDS, tags: [newsroomCacheTag(market)] }
      )();
    } catch (error) {
      if (error instanceof MissingNewsroomValue) return null as Result;
      throw error;
    }
  });
}

export function apiBase(): URL {
  let url: URL;
  try {
    url = new URL(process.env.CMS_API_BASE_URL || "");
  } catch {
    throw new NewsroomRequestError();
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname.replace(/\/$/, "") !== "/api/v1"
  )
    throw new NewsroomRequestError();
  url.pathname = "/api/v1/";
  return url;
}

async function request(
  market: CountryCode,
  path: string,
  query: Record<string, string> = {},
  allow404 = false
): Promise<{ data: unknown; base: string }> {
  assertMarket(market);
  const base = apiBase();
  const url = new URL(`sites/${market}/${path}`, base);
  url.search = new URLSearchParams(query).toString();
  // The CMS advertises max-age=60, stale-while-revalidate=300. Every origin read
  // uses a unique URL plus bypass headers so a webhook can't refill the cache
  // from an older upstream copy. The nonce is not part of the cache identity.
  url.searchParams.set("_locator_fresh", randomUUID());
  let response: Response;
  try {
    response = await fetch(url, {
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
      headers: { "Cache-Control": "no-cache, no-store, max-age=0", Pragma: "no-cache" },
    });
  } catch {
    throw new NewsroomRequestError();
  }
  if (response.status === 404 && allow404) {
    await response.body?.cancel().catch(() => {});
    return { data: null, base: base.href };
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => {});
    throw new NewsroomRequestError(response.status);
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new NewsroomRequestError();
  }
  return { data, base: base.href };
}

function bounded(value: number, max: number) {
  if (!Number.isSafeInteger(value) || value < 1 || value > max) throw new NewsroomRequestError(400);
}
function segment(value: string) {
  if (!isSlug(value)) throw new NewsroomRequestError(400);
  return encodeURIComponent(value);
}
function listQuery(
  page: number,
  limit: number,
  q: string,
  tag: string,
  featured?: boolean,
  when?: NewsroomWhen
) {
  bounded(page, Number.MAX_SAFE_INTEGER);
  bounded(limit, 50);
  if (
    typeof q !== "string" ||
    q.length > 200 ||
    typeof tag !== "string" ||
    (tag && !isSlug(tag)) ||
    (featured !== undefined && typeof featured !== "boolean") ||
    (when !== undefined && when !== "upcoming" && when !== "past")
  )
    throw new NewsroomRequestError(400);
  const query: Record<string, string> = { page: String(page), limit: String(limit) };
  if (q) query.q = q;
  if (tag) query.tag = tag;
  if (featured !== undefined) query.featured = String(featured);
  if (when) query.when = when;
  return query;
}
function samePage(result: NewsroomList, page: number, limit: number) {
  if (result.pagination.page !== page || result.pagination.limit !== limit)
    throw new NewsroomRequestError();
}

/** Active categories of the market (hidden ones are absent), with counts. */
export const getCategories = newsroomCache(
  "categories",
  async (market: CountryCode): Promise<NewsroomCategories> => {
    const r = await request(market, "categories");
    return parseCategories(r.data, r.base);
  }
);

/** One category; null when it doesn't exist, is hidden or isn't in this market. */
export const getCategory = newsroomCache(
  "category",
  async (market: CountryCode, category: string): Promise<NewsroomCategory | null> => {
    const r = await request(market, `categories/${segment(category)}`, {}, true);
    return r.data === null ? null : parseCategory(r.data, r.base, category);
  }
);

/** A page of a category; null when the category isn't public in this market. */
export const listCategoryArticles = newsroomCache(
  "category-articles",
  async (
    market: CountryCode,
    category: string,
    page: number = 1,
    limit: number = 12,
    q: string = "",
    tag: string = "",
    featured?: boolean,
    when?: NewsroomWhen
  ): Promise<NewsroomCategoryList | null> => {
    const query = listQuery(page, limit, q, tag, featured, when);
    const r = await request(market, `categories/${segment(category)}/articles`, query, true);
    if (r.data === null) return null;
    const result = parseCategoryList(r.data, r.base, market, category);
    samePage(result, page, limit);
    return result;
  }
);

/** One article of a category; null for an authoritative 404. */
export const getArticle = newsroomCache(
  "article",
  async (market: CountryCode, category: string, slug: string): Promise<NewsroomDetail | null> => {
    const r = await request(market, `categories/${segment(category)}/articles/${segment(slug)}`, {}, true);
    if (r.data === null) return null;
    const article = parseDetail(r.data, r.base, market, category);
    if (article.slug !== slug) throw new NewsroomRequestError();
    return article;
  }
);

/** Editor picks, then the latest in the same category; null when the article is gone. */
export const getRelatedArticles = newsroomCache(
  "related",
  async (
    market: CountryCode,
    category: string,
    slug: string,
    limit: number = 3
  ): Promise<NewsroomCard[] | null> => {
    bounded(limit, 12);
    const r = await request(
      market,
      `categories/${segment(category)}/articles/${segment(slug)}/related`,
      { limit: String(limit) },
      true
    );
    if (r.data === null) return null;
    const items = parseCards(r.data, r.base, market);
    if (items.length > limit || items.some((i) => i.slug === slug && i.category.slug === category))
      throw new NewsroomRequestError();
    return items;
  }
);

/** All (every newsroom category) or Videos (articles with a main video). */
export const listCollection = newsroomCache(
  "collection",
  async (
    market: CountryCode,
    collection: NewsroomCollection,
    page: number = 1,
    limit: number = 12,
    q: string = "",
    tag: string = "",
    featured?: boolean
  ): Promise<NewsroomList> => {
    if (collection !== "all" && collection !== "videos") throw new NewsroomRequestError(400);
    const query = listQuery(page, limit, q, tag, featured);
    const r = await request(market, `collections/${collection}/articles`, query);
    const result = parseCollectionList(r.data, r.base, market, collection);
    samePage(result, page, limit);
    return result;
  }
);

/** Every published article of the market's visible categories (sitemap). */
export const getNewsroomSlugs = newsroomCache(
  "slugs",
  async (market: CountryCode): Promise<NewsroomSlug[]> => {
    const r = await request(market, "newsroom/slugs");
    return parseSlugs(r.data, market);
  }
);

/** Where an old category or article URL lives now; null when nothing matches. */
export const resolveLocation = newsroomCache(
  "resolve",
  async (market: CountryCode, category: string, article: string = ""): Promise<NewsroomLocation | null> => {
    const query: Record<string, string> = {};
    if (!isSlug(category) || (article && !isSlug(article))) throw new NewsroomRequestError(400);
    query.category = category;
    if (article) query.article = article;
    const r = await request(market, "newsroom/resolve", query, true);
    if (r.data === null) return null;
    const location = parseLocation(r.data);
    if (article && !location.article) throw new NewsroomRequestError();
    return location;
  }
);
