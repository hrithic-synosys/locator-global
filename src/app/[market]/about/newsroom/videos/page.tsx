import type { Metadata } from "next";
import type { CountryCode } from "@/config/countries";
import { VideosPage, videosMetadata, type SearchParams } from "@/components/about/newsroom/category/CategoryPages";

// The CMS Videos collection: every newsroom article with a main video.
export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ market: CountryCode }>;
  searchParams: Promise<SearchParams>;
};
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { market } = await params;
  return videosMetadata(market, await searchParams);
}
export default async function NewsroomVideosPage({ params, searchParams }: Props) {
  const { market } = await params;
  return <VideosPage market={market} search={await searchParams} />;
}
