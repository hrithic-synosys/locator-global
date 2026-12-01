import "server-only";
import { connection } from "next/server";
import type { CountryCode } from "../../config/countries";
import { listCategoryArticles } from "../cms-newsroom/client";
import { teaserCmsCard } from "../cms-newsroom/cards";
import { blogHref, companyNewsHref, dateLabel, productUpdateHref } from "./urls";
import type { CmsCard, CompanyNewsCard, ProductUpdateCard } from "./types";

/** Secondary feeds can fail locally without taking commercial pages down.
 * Callers must display the unavailable state, never masquerade it as empty.
 * Reads the newsroom Blog category (same per-market cache and webhook as the
 * newsroom) and keeps the established Blog card shape for the teasers. */
export async function teaserBlogs(market: CountryCode, limit: number) {
  await connection();
  try {
    const result = await listCategoryArticles(market, "blog", 1, limit);
    // null: the Blog category isn't public in this market, which is empty, not an outage.
    return { items: (result?.items ?? []).map(teaserCmsCard), unavailable: false };
  } catch {
    return { items: [] as CmsCard[], unavailable: true };
  }
}
export const teaserCard = (post: CmsCard) => ({
  ...post,
  tag: post.category.name,
  date: post.publishedAt,
  dateLabel: dateLabel(post.publishedAt),
  hero: post.banner,
});
export const newsroomCard = (post: CmsCard) => ({
  id: post.id,
  category: "blog" as const,
  tag: post.category.name,
  title: post.title,
  excerpt: post.excerpt,
  image: post.banner?.src || "",
  alt: post.banner?.alt || "",
  date: dateLabel(post.publishedAt),
  href: blogHref(post.market, post.slug),
});
/** Company News cards on the newsroom board; CMS media keeps its own host. */
export const newsroomCompanyNewsCard = (post: CompanyNewsCard) => ({
  id: post.id,
  category: "company" as const,
  tag: post.category.name,
  title: post.title,
  excerpt: post.excerpt,
  image: post.banner?.src || "",
  alt: post.banner?.alt || "",
  date: dateLabel(post.publishedAt),
  href: companyNewsHref(post.market, post.slug),
  cms: true,
  video: post.format === "video",
});
/** Product Updates cards on the newsroom board's Product Updates tab. */
export const newsroomProductUpdateCard = (post: ProductUpdateCard) => ({
  id: post.id,
  category: "product" as const,
  tag: post.category.name,
  title: post.title,
  excerpt: post.excerpt,
  image: post.banner?.src || "",
  alt: post.banner?.alt || "",
  date: dateLabel(post.publishedAt),
  href: productUpdateHref(post.market, post.slug),
  cms: true,
  video: post.format === "video",
});
