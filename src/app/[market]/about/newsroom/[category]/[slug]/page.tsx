import type { Metadata } from "next";
import type { CountryCode } from "@/config/countries";
import {
  CategoryArticlePage,
  categoryArticleMetadata,
} from "@/components/about/newsroom/category/CategoryPages";

// An article of any CMS category: /about/newsroom/{category}/{slug}.
export const dynamic = "force-dynamic";
export const dynamicParams = true;
type Props = { params: Promise<{ market: CountryCode; category: string; slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { market, category, slug } = await params;
  return categoryArticleMetadata(market, category, slug);
}
export default async function NewsroomArticlePage({ params }: Props) {
  const { market, category, slug } = await params;
  return <CategoryArticlePage market={market} category={category} slug={slug} />;
}
