import type { CountryCode } from "../../config/countries";
import { newsroomHref, readBlogFilters } from "../cms-blog/urls";
import type { NewsroomWhen } from "./types";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isSlug = (value: unknown): value is string =>
  typeof value === "string" && value.length <= 240 && SLUG_PATTERN.test(value);

/** Static routes under /about/newsroom that are not categories. */
export const NEWSROOM_STATIC_ROUTES = new Set(["videos"]);

export const categoryBase = (market: CountryCode, category: string) =>
  `${newsroomHref(market)}/${encodeURIComponent(category)}`;
export const articleHref = (market: CountryCode, category: string, slug: string) =>
  `${categoryBase(market, category)}/${encodeURIComponent(slug)}`;
export const videosBase = (market: CountryCode) => `${newsroomHref(market)}/videos`;

export type NewsroomFilters = {
  page: number;
  q: string;
  tag: string;
  featured?: boolean;
  when?: NewsroomWhen;
};

/** Listing query parameters; `when` only for categories with event dates. */
export function readNewsroomFilters(
  search: Record<string, string | string[] | undefined>,
  allowWhen = false
): NewsroomFilters {
  const filters: NewsroomFilters = readBlogFilters(search);
  const when = typeof search.when === "string" ? search.when : "";
  if (allowWhen && (when === "upcoming" || when === "past")) filters.when = when;
  return filters;
}

export function listingPageHref(base: string, filters: NewsroomFilters, page: number): string {
  const query = new URLSearchParams();
  if (page > 1) query.set("page", String(page));
  if (filters.q) query.set("q", filters.q);
  if (filters.tag) query.set("tag", filters.tag);
  if (filters.featured !== undefined) query.set("featured", String(filters.featured));
  if (filters.when) query.set("when", filters.when);
  return base + (query.size ? `?${query}` : "");
}
