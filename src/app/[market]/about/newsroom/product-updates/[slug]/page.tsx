import type { Metadata } from "next";
import type { CountryCode } from "@/config/countries";
import {
  CategoryArticlePage,
  categoryArticleMetadata,
} from "@/components/about/newsroom/category/CategoryPages";

// Article of the built-in "product-updates" category; same page as
// /about/newsroom/[category]/[slug]. New slugs work without a rebuild.
export const dynamic = "force-dynamic";
export const dynamicParams = true;
const CATEGORY = "product-updates";
type Props = { params: Promise<{ market: CountryCode; slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { market, slug } = await params;
  return categoryArticleMetadata(market, CATEGORY, slug);
}
export default async function ProductUpdatesArticlePage({ params }: Props) {
  const { market, slug } = await params;
  return <CategoryArticlePage market={market} category={CATEGORY} slug={slug} />;
}
