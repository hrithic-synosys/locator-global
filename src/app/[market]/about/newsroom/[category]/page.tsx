import type { Metadata } from "next";
import type { CountryCode } from "@/config/countries";
import {
  CategoryIndexPage,
  categoryIndexMetadata,
  type SearchParams,
} from "@/components/about/newsroom/category/CategoryPages";

// Every CMS category: /about/newsroom/{category}. Categories are created in the
// CMS, so there is no build-time list; unknown or hidden ones answer 404.
export const dynamic = "force-dynamic";
export const dynamicParams = true;
type Props = {
  params: Promise<{ market: CountryCode; category: string }>;
  searchParams: Promise<SearchParams>;
};
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { market, category } = await params;
  return categoryIndexMetadata(market, category, await searchParams);
}
export default async function NewsroomCategoryPage({ params, searchParams }: Props) {
  const { market, category } = await params;
  return <CategoryIndexPage market={market} category={category} search={await searchParams} />;
}
