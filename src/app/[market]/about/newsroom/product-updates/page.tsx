import type { Metadata } from "next";
import type { CountryCode } from "@/config/countries";
import {
  CategoryIndexPage,
  categoryIndexMetadata,
  type SearchParams,
} from "@/components/about/newsroom/category/CategoryPages";

// Built-in "product-updates" category; same page as /about/newsroom/[category].
export const dynamic = "force-dynamic";
const CATEGORY = "product-updates";
type Props = {
  params: Promise<{ market: CountryCode }>;
  searchParams: Promise<SearchParams>;
};
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { market } = await params;
  return categoryIndexMetadata(market, CATEGORY, await searchParams);
}
export default async function ProductUpdatesIndexPage({ params, searchParams }: Props) {
  const { market } = await params;
  return <CategoryIndexPage market={market} category={CATEGORY} search={await searchParams} />;
}
