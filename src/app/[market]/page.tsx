import { marketMetadata } from '@/lib/country/metadata';
import type { CountryCode } from '@/config/countries';
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import HeroSection from "@/components/HeroSection";
import RoadSection from "@/components/RoadSection";
import ScrollShowcase from "@/components/ScrollShowcase";
import FeatureSlider from "@/components/FeatureSlider";
import AnimatedGlobeHero from "@/components/AnimatedGlobeHero";
import VideoHeroSection from "@/components/VideoHeroSection";
import SmartIoT from "@/components/SmartIoT";
import Footer from "@/components/layouts/Footer";
import { saHome } from "@/content/pages/home/sa";

// Bottom-of-page sections: self-contained (no shared scroll context), so we
// defer their client JS into separate chunks. SSR stays ON — the HTML is still
// server-rendered, so there is no pop-in, layout shift, or visual change.
const TestimonialCarousel = dynamic(
  () => import("@/components/TestimonialCarousel/TestimonialCarousel"),
);
const LogoMarquee = dynamic(() => import("@/components/Logomarquee"));
const BlogSection = dynamic(() => import("@/components/BlogSection"));

const pageMetadata: Metadata = {
  title: "#1 GPS and Fleet Tracking System Provider in UAE | LOCATOR",
  description:
    "Manage your fleet smarter with LOCATOR’s GPS vehicle tracking and fleet management solutions in the UAE. Improve efficiency, reduce fuel costs and optimise operations.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "LOCATOR — Fleet Telematics & GPS Tracking UAE",
    description:
      "Real-time visibility for vehicles, drivers, and business assets across the UAE.",
    url: "/",
    type: "website",
  },
};

// `home-main` on <main> is a hook for the off-screen rendering rules at the
// bottom of globals.css and carries no styling of its own. It scopes them to
// this page's own sections, so the same components used on other routes are
// unaffected.
export default async function Home({ params }: { params: Promise<{ market: CountryCode }> }) {
  const { market } = await params;
  const content = market === 'sa' ? saHome : undefined;
  return (
    <main className="home-main min-h-screen bg-white relative">
      <HeroSection market={market} headlines={content?.hero} />

      {/* Road needs elevated z-index to layer over hero bottom edge */}
      <div style={{ position: 'relative', zIndex: 200 }}>
        <RoadSection />
      </div>

      <ScrollShowcase copy={content && [content.fleet, content.video]} />
      <FeatureSlider copy={content?.taskManager} />
      {/* Global drops the "UAE" from the heading; it still ends "with Real-Time Control". */}
      <SmartIoT {...(content?.smartIoT ?? (market === 'global' ? { heading: 'Smart IoT & GPS Asset Tracking Solutions' } : {}))} />
      <AnimatedGlobeHero stats={content?.stats} />
      <VideoHeroSection {...(content && {
        headline: content.hero[0].before + content.hero[0].emphasis + content.hero[0].after,
        subline: content.hero[0].sub,
      })} />
      <TestimonialCarousel />
      <LogoMarquee />
      <BlogSection copy={content?.blog} />
      <Footer quickContactCopy={content?.quickContact} />
    </main>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ market: CountryCode }> }): Promise<Metadata> {
  const { market } = await params;
  if (market === 'sa') {
    const { title, description, keywords } = saHome.seo;
    return marketMetadata({
      title: { absolute: title },
      description,
      keywords,
      openGraph: { title, description, type: 'website' },
    }, market, "/");
  }
  return marketMetadata(pageMetadata, market, "/");
}
