import { marketMetadata } from "@/lib/country/metadata";
import type { CountryCode } from "@/config/countries";
import type { Metadata } from "next";
import ScrollReveal from "@/components/software/ScrollReveal";
import NewsroomHero from "@/components/about/newsroom/NewsroomHero";
import NewsroomTicker from "@/components/about/newsroom/NewsroomTicker";
import NewsroomBoard from "@/components/about/newsroom/NewsroomBoard";
import NewsroomHighlights from "@/components/about/newsroom/NewsroomHighlights";
import NewsroomSubscribe from "@/components/about/newsroom/NewsroomSubscribe";
import AboutPillarNav from "@/components/about/AboutPillarNav";
import Footer from "@/components/layouts/Footer";
import NewsroomVideosAndBlogs from "@/components/about/newsroom/NewsroomVideosAndBlogs";

import { getCategories, listCategoryArticles, listCollection } from "@/lib/cms-newsroom/client";
import { Suspense } from "react";
import { loadNewsroom } from "@/lib/cms-newsroom/resource";
import ContentState from "@/components/about/newsroom/ContentState";
import NewsroomBoardSection, { ALL_LIMIT } from "@/components/about/newsroom/NewsroomBoardSection";
import NewsroomFeed from "@/components/about/newsroom/NewsroomFeed";
import { assertMarket } from "@/lib/cms-blog/urls";
export const dynamic = "force-dynamic";

const pageMetadata: Metadata = {
  title: "Newsroom — About Locator",
  description:
    "Company news, product announcements, and updates from the team building Locator’s AI-powered IoT platform.",
  alternates: { canonical: "/about/newsroom" },
  openGraph: {
    title: "Newsroom | Locator",
    description: "Company news and updates from the Locator team.",
    url: "/about/newsroom",
    type: "website",
  },
};

export default async function AboutNewsroomPage({
  params,
  searchParams,
}: {
  params: Promise<{ market: CountryCode }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { market } = await params;
  assertMarket(market);
  const query = await searchParams;
  const raw = typeof query.blogPage === "string" ? query.blogPage : "";
  const page = /^\d{1,7}$/.test(raw) && Number(raw) > 0 ? Number(raw) : 1;
  // Every CMS read starts here in parallel and streams in its own boundary:
  // a slow or failed section never blocks the newsroom or the other sections.
  const categories = loadNewsroom(() => getCategories(market));
  const all = loadNewsroom(() => listCollection(market, "all", 1, ALL_LIMIT));
  const blogs = loadNewsroom(() => listCategoryArticles(market, "blog", page, 3));
  return (
    <main
      style={{ background: "#ffffff", minHeight: "100vh", overflowX: "clip" }}
    >
      <ScrollReveal />
      <NewsroomHero />
      <NewsroomTicker />
      <Suspense
        fallback={
          <div style={{ maxWidth: 1320, margin: "0 auto", padding: "clamp(28px,4vw,44px) 28px" }}>
            <ContentState state="loading" title="Preparing the newsroom" />
          </div>
        }
      >
        <NewsroomBoardSection market={market} categories={categories} all={all} />
      </Suspense>
      <NewsroomHighlights />
      <NewsroomVideosAndBlogs
        key={`videos-and-blogs:${market}`}
        market={market}
        blogContent={
          <Suspense fallback={<ContentState state="loading" />}>
            <NewsroomFeed resource={blogs} market={market} variant="teasers" name="Blog articles" />
          </Suspense>
        }
      />
      <NewsroomSubscribe />
      <AboutPillarNav current="newsroom" />
      <Footer />
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ market: CountryCode }>;
}): Promise<Metadata> {
  const { market } = await params;
  return marketMetadata(pageMetadata, market, "/about/newsroom");
}
