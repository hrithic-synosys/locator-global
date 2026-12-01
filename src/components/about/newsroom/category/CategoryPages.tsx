import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache, Suspense, type ReactNode } from "react";
import { countries, type CountryCode } from "@/config/countries";
import { siteConfig, siteUrl } from "@/config/site";
import { countryPath } from "@/lib/country/paths";
import { marketMetadata } from "@/lib/country/metadata";
import { assertMarket, newsroomHref, serializeJsonLd } from "@/lib/cms-blog/urls";
import {
  getArticle,
  getCategory,
  getRelatedArticles,
  listCategoryArticles,
  listCollection,
  resolveLocation,
} from "@/lib/cms-newsroom/client";
import { loadNewsroom } from "@/lib/cms-newsroom/resource";
import {
  absoluteImage,
  listingMetadata,
  newsroomArticleJsonLd,
  newsroomArticleMetadata,
  newsroomArticleUrl,
  newsroomCanonical,
} from "@/lib/cms-newsroom/seo";
import { cardImage, isUpcoming } from "@/lib/cms-newsroom/cards";
import type { NewsroomCategory, NewsroomDetail } from "@/lib/cms-newsroom/types";
import {
  articleHref,
  categoryBase,
  isSlug,
  listingPageHref,
  readNewsroomFilters,
  videosBase,
  type NewsroomFilters,
} from "@/lib/cms-newsroom/urls";
import ScrollReveal from "@/components/software/ScrollReveal";
import SoftwareNavbar from "@/components/software/SoftwareNavbar";
import NewsroomSubscribe from "@/components/about/newsroom/NewsroomSubscribe";
import AboutPillarNav from "@/components/about/AboutPillarNav";
import Footer from "@/components/layouts/Footer";
import ContentState from "@/components/about/newsroom/ContentState";
import NewsroomPageState from "@/components/about/newsroom/NewsroomPageState";
import BlogArticle, { RelatedArticles } from "@/components/about/newsroom/blog/BlogArticle";
import NewsroomListing, { type ListingCopy } from "./NewsroomListing";

/**
 * Shared newsroom pages. Every category (built-in or created in the CMS) uses
 * /about/newsroom/{category} and /about/newsroom/{category}/{slug}; the older
 * static Blog, Company News and Product Updates routes delegate here.
 *
 * Each page reads the CMS through the cached newsroom client: one read per
 * request for metadata and page (React cache), 60s Data Cache per market,
 * expired immediately by the CMS webhook. An outage shows a temporary state,
 * never a 404; a genuine 404 first asks the CMS whether the URL moved.
 */

export type SearchParams = Record<string, string | string[] | undefined>;
const LIST_LIMIT = 12;

/** Established titles of the built-in categories (kept for search engines). */
const PRESETS: Record<string, { title: string; absolute: boolean; description: string; noun: string; lead: string }> = {
  blog: {
    title: "Locator Blog | Fleet Tracking & GPS Solutions",
    absolute: false,
    description:
      "Expert advice and fleet management strategies from LOCATOR. Guides on GPS tracking, fleet software, driver behaviour and connected fleet operations.",
    noun: "articles",
    lead: "Read Full Article →",
  },
  "company-news": {
    title: "LOCATOR Company News | Announcements & Updates",
    absolute: true,
    description: "Company announcements, milestones and updates from LOCATOR, the GPS tracking and fleet management company.",
    noun: "company news",
    lead: "Read Full Story →",
  },
  "product-updates": {
    title: "LOCATOR Product Updates | New Features & Releases",
    absolute: true,
    description:
      "New features, platform releases and product updates from LOCATOR’s GPS tracking and fleet management software.",
    noun: "product updates",
    lead: "Read Full Update →",
  },
  events: { title: "", absolute: false, description: "", noun: "events", lead: "View Event →" },
  "customer-stories": { title: "", absolute: false, description: "", noun: "customer stories", lead: "Read the Story →" },
  "media-coverage": { title: "", absolute: false, description: "", noun: "media coverage", lead: "Read More →" },
};
const DEFAULT_DESCRIPTION = "News, stories and updates from LOCATOR.";

function categoryCopy(category: NewsroomCategory): ListingCopy & { seoTitle: string; absolute: boolean; seoDescription: string } {
  const preset = PRESETS[category.slug];
  return {
    title: category.name,
    description: category.description,
    noun: preset?.noun || "articles",
    lead: preset?.lead || "Read More →",
    seoTitle: category.seoTitle || preset?.title || `${category.name} | Newsroom`,
    absolute: Boolean(category.seoTitle) || Boolean(preset?.absolute),
    seoDescription: category.seoDescription || preset?.description || category.description || DEFAULT_DESCRIPTION,
  };
}
const hasEvents = (category: NewsroomCategory) => category.fields.groups.eventDetails !== "off";

function Shell({ children }: { children: ReactNode }) {
  return (
    <main style={{ background: "#fff", minHeight: "100vh", overflowX: "clip" }}>
      <ScrollReveal />
      <SoftwareNavbar />
      {children}
      <NewsroomSubscribe />
      <AboutPillarNav current="newsroom" />
      <Footer />
    </main>
  );
}

function Unavailable({ market, title, description }: { market: CountryCode; title: string; description: string }) {
  return (
    <div style={{ maxWidth: 1180, margin: "32px auto", padding: "0 28px" }}>
      <ContentState state="unavailable" headingLevel={1} title={title} description={description} href={newsroomHref(market)} />
    </div>
  );
}

// ───────────────────────── category index ─────────────────────────

/** One CMS read per request for metadata and page. */
const categoryForRoute = cache(async (market: CountryCode, category: string) => {
  assertMarket(market);
  if (!isSlug(category)) notFound();
  const result = await loadNewsroom(() => getCategory(market, category));
  if (result.status === "ready" && !result.data) {
    // Renamed category: send old links to its current URL.
    const moved = await loadNewsroom(() => resolveLocation(market, category));
    if (moved.status === "ready" && moved.data && moved.data.category !== category)
      redirect(categoryBase(market, moved.data.category));
    notFound();
  }
  return result;
});

export async function categoryIndexMetadata(
  market: CountryCode,
  slug: string,
  search: SearchParams
): Promise<Metadata> {
  const result = await categoryForRoute(market, slug);
  const path = `/about/newsroom/${slug}`;
  if (result.status === "unavailable")
    return marketMetadata({ title: "Newsroom", description: DEFAULT_DESCRIPTION }, market, path);
  const category = result.data!;
  const copy = categoryCopy(category);
  const filters = readNewsroomFilters(search, hasEvents(category));
  return listingMetadata({
    market,
    path,
    canonical: listingPageHref(categoryBase(market, slug), filters, filters.page),
    title: copy.seoTitle,
    absoluteTitle: copy.absolute,
    description: copy.seoDescription,
    image: category.heroImage,
  });
}

export async function CategoryIndexPage({
  market,
  category: slug,
  search,
}: {
  market: CountryCode;
  category: string;
  search: SearchParams;
}) {
  const result = await categoryForRoute(market, slug);
  if (result.status === "unavailable")
    return (
      <Shell>
        <Unavailable
          market={market}
          title="This page is temporarily unavailable"
          description="We can’t load this part of the newsroom right now. Please try again shortly."
        />
      </Shell>
    );
  const category = result.data!;
  const filters = readNewsroomFilters(search, hasEvents(category));
  return (
    <Shell>
      <Suspense
        key={JSON.stringify([market, slug, filters])}
        fallback={
          <div style={{ maxWidth: 1180, margin: "32px auto", padding: "0 28px" }}>
            <ContentState state="loading" title={`Loading ${category.name}`} />
          </div>
        }
      >
        <CategoryResults market={market} category={category} filters={filters} />
      </Suspense>
    </Shell>
  );
}

async function CategoryResults({
  market,
  category,
  filters,
}: {
  market: CountryCode;
  category: NewsroomCategory;
  filters: NewsroomFilters;
}) {
  const copy = categoryCopy(category);
  const base = categoryBase(market, category.slug);
  const resource = await loadNewsroom(() =>
    listCategoryArticles(market, category.slug, filters.page, LIST_LIMIT, filters.q, filters.tag, filters.featured, filters.when)
  );
  // null: the category was hidden after this request started.
  if (resource.status === "ready" && !resource.data) notFound();
  if (resource.status === "unavailable")
    return (
      <Unavailable
        market={market}
        title={`${category.name} temporarily unavailable`}
        description={`We’re having trouble loading ${copy.noun} right now. Please try again shortly.`}
      />
    );
  const list = resource.data!;
  const url = siteUrl + listingPageHref(base, filters, filters.page);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url + "#collection",
        name: category.name,
        description: copy.seoDescription,
        url,
        inLanguage: countries[market].locale,
        publisher: { "@type": "Organization", name: siteConfig.name, url: siteUrl },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: list.items.map((post, i) => {
            const image = cardImage(post);
            return {
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": category.slug === "blog" ? "BlogPosting" : "NewsArticle",
                headline: post.title,
                description: post.excerpt,
                datePublished: post.publishedAt,
                ...(image ? { image: absoluteImage(image.src) } : {}),
                url: siteUrl + articleHref(market, post.category.slug, post.slug),
              },
            };
          }),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: siteUrl + countryPath("/", market) },
          { name: "Newsroom", item: siteUrl + newsroomHref(market) },
          { name: category.name, item: siteUrl + base },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      <NewsroomListing
        market={market}
        posts={list.items}
        pagination={list.pagination}
        filters={filters}
        base={base}
        copy={copy}
        eventTabs={hasEvents(category)}
      />
    </>
  );
}

// ───────────────────────── videos collection ─────────────────────────

const VIDEOS_COPY: ListingCopy = {
  title: "Videos",
  description: "Product walkthroughs, customer stories and event highlights from LOCATOR.",
  noun: "videos",
  lead: "Watch Video →",
};

export async function videosMetadata(market: CountryCode, search: SearchParams): Promise<Metadata> {
  assertMarket(market);
  const filters = readNewsroomFilters(search);
  return listingMetadata({
    market,
    path: "/about/newsroom/videos",
    canonical: listingPageHref(videosBase(market), filters, filters.page),
    title: "Videos | Newsroom",
    description: VIDEOS_COPY.description!,
  });
}

export async function VideosPage({ market, search }: { market: CountryCode; search: SearchParams }) {
  assertMarket(market);
  const filters = readNewsroomFilters(search);
  return (
    <Shell>
      <Suspense
        key={JSON.stringify([market, filters])}
        fallback={
          <div style={{ maxWidth: 1180, margin: "32px auto", padding: "0 28px" }}>
            <ContentState state="loading" title="Loading videos" />
          </div>
        }
      >
        <VideoResults market={market} filters={filters} />
      </Suspense>
    </Shell>
  );
}

async function VideoResults({ market, filters }: { market: CountryCode; filters: NewsroomFilters }) {
  const resource = await loadNewsroom(() =>
    listCollection(market, "videos", filters.page, LIST_LIMIT, filters.q, filters.tag, filters.featured)
  );
  if (resource.status === "unavailable")
    return (
      <Unavailable
        market={market}
        title="Videos temporarily unavailable"
        description="We’re having trouble loading videos right now. Please try again shortly."
      />
    );
  return (
    <NewsroomListing
      market={market}
      posts={resource.data.items}
      pagination={resource.data.pagination}
      filters={filters}
      base={videosBase(market)}
      copy={VIDEOS_COPY}
      showCategory
    />
  );
}

// ───────────────────────── article ─────────────────────────

/** One CMS read per request for metadata and page; moved articles redirect. */
const articleForRoute = cache(async (market: CountryCode, category: string, slug: string) => {
  assertMarket(market);
  if (!isSlug(category) || !isSlug(slug)) notFound();
  const result = await loadNewsroom(async () => {
    const item = await getArticle(market, category, slug);
    if (item) newsroomCanonical(item);
    return item;
  });
  if (result.status === "ready" && !result.data) {
    // Renamed or moved to another category: send old links to the current URL.
    // A temporary redirect, because editors can move it back later.
    const moved = await loadNewsroom(() => resolveLocation(market, category, slug));
    if (
      moved.status === "ready" &&
      moved.data?.article &&
      (moved.data.category !== category || moved.data.article !== slug)
    )
      redirect(articleHref(market, moved.data.category, moved.data.article));
    notFound();
  }
  return result;
});

export async function categoryArticleMetadata(market: CountryCode, category: string, slug: string): Promise<Metadata> {
  const result = await articleForRoute(market, category, slug);
  if (result.status === "unavailable")
    return marketMetadata(
      { title: "Newsroom", description: DEFAULT_DESCRIPTION },
      market,
      `/about/newsroom/${category}/${encodeURIComponent(slug)}`
    );
  return newsroomArticleMetadata(result.data!);
}

export async function CategoryArticlePage({
  market,
  category,
  slug,
}: {
  market: CountryCode;
  category: string;
  slug: string;
}) {
  const result = await articleForRoute(market, category, slug);
  if (result.status === "unavailable")
    return (
      <NewsroomPageState
        unavailable
        title="This story is temporarily unavailable"
        description="We can’t load this story right now. Please try again shortly or explore the rest of our newsroom."
      />
    );
  const item = result.data!;
  const base = categoryBase(item.market, item.category.slug);
  const hasText = item.content.some((block) => !["video", "mainVideo", "eventDetails", "document", "carousel", "image", "linkCard"].includes(block.type));
  return (
    <main style={{ background: "#fff", minHeight: "100vh", overflowX: "clip" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(newsroomArticleJsonLd(item)) }} />
      <ScrollReveal />
      <SoftwareNavbar />
      <BlogArticle
        key={item.market + ":" + item.category.slug + ":" + item.slug}
        market={item.market}
        collection={item.category.slug === "blog" ? "blogs" : "company-news"}
        title={item.title}
        excerpt={item.excerpt}
        coverImage={item.cover}
        content={item.content}
        format={item.category.name}
        author={item.author}
        summary={item.summary}
        categoryName={item.category.name}
        publishedAt={item.publishedAt}
        readingMinutes={hasText ? item.readingMinutes : undefined}
        url={newsroomArticleUrl(item.market, item.category.slug, item.slug)}
        crumb={{ label: item.category.name, href: base }}
        groups={{
          mainVideo: item.mainVideo,
          eventDetails: item.eventDetails,
          externalSource: item.externalSource,
          customerProfile: item.customerProfile,
          releaseNotes: item.releaseNotes,
          documents: item.documents,
          eventUpcoming: item.eventDetails ? isUpcoming(item.eventDetails) : undefined,
        }}
        tags={item.tags.map((tag) => ({ name: tag.name, href: `${base}?tag=${encodeURIComponent(tag.slug)}` }))}
        relatedContent={
          <Suspense fallback={null}>
            <RelatedContent item={item} />
          </Suspense>
        }
      />
      <NewsroomSubscribe />
      <AboutPillarNav current="newsroom" />
      <Footer />
    </main>
  );
}

// A failed related feed only hides the related list; the article stays readable.
async function RelatedContent({ item }: { item: NewsroomDetail }) {
  const related = await loadNewsroom(() => getRelatedArticles(item.market, item.category.slug, item.slug));
  const items = related.status === "ready" ? related.data || [] : [];
  return (
    <RelatedArticles
      title={item.category.slug === "blog" ? "Related articles" : `More from ${item.category.name}`}
      allHref={categoryBase(item.market, item.category.slug)}
      articles={items.map((post) => ({
        id: post.category.slug + "/" + post.id,
        slug: post.slug,
        title: post.title,
        publishedAt: post.publishedAt,
        category: { name: post.category.name },
        banner: post.cover,
        href: articleHref(post.market, post.category.slug, post.slug),
      }))}
      showThumbs={Boolean(item.cover)}
    />
  );
}
