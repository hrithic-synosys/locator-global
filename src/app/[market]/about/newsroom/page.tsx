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

// The locator.ae newsroom (static content, no CMS) under the Global hero and metadata.
// Reading ?tab= opens the requested newsroom tab on the server, so the page is
// rendered per request instead of once at build time.
export default async function AboutNewsroomPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const { tab } = await searchParams;
  return (
    <main style={{ background: "#ffffff", minHeight: "100vh", overflowX: "clip" }}>
      <ScrollReveal />
      <NewsroomHero />
      <NewsroomTicker />
      <NewsroomBoard initialTab={typeof tab === "string" ? tab : undefined} />
      <NewsroomHighlights />
      <NewsroomVideosAndBlogs />
      <NewsroomSubscribe title="Stay Connected with LOCATOR" />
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
