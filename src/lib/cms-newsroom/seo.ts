import type { Metadata } from "next";
import { countries, type CountryCode } from "../../config/countries";
import { canIndex } from "../../config/indexing";
import { siteConfig, siteUrl } from "../../config/site";
import { countryPath } from "../country/paths";
import { newsroomHref } from "../cms-blog/urls";
import { articleHref, categoryBase } from "./urls";
import { NewsroomPayloadError } from "./validation";
import type { NewsroomDetail, EventDetails } from "./types";

export const newsroomArticleUrl = (market: CountryCode, category: string, slug: string) =>
  new URL(articleHref(market, category, slug), siteUrl).href;
export const absoluteImage = (url: string) => new URL(url, siteUrl).href;
/** Path without the market prefix, as the indexing settings list it. */
const unprefixed = (market: CountryCode, href: string) => href.slice(countries[market].prefix.length) || "/";

/** A canonical pointing elsewhere needs editorial review, not silent rewriting. */
export function newsroomCanonical(post: NewsroomDetail): string {
  const expected = newsroomArticleUrl(post.market, post.category.slug, post.slug);
  if (post.seo.canonicalUrl && post.seo.canonicalUrl !== expected) throw new NewsroomPayloadError();
  return expected;
}

export function newsroomArticleMetadata(post: NewsroomDetail): Metadata {
  const url = newsroomCanonical(post),
    title = post.seo.title || post.title,
    description = post.seo.description || post.excerpt;
  const image = post.seo.ogImage || post.cover?.src;
  const images = image
    ? [
        {
          url: absoluteImage(image),
          ...(post.cover && !post.seo.ogImage
            ? { width: post.cover.width, height: post.cover.height, alt: post.cover.alt }
            : {}),
        },
      ]
    : [];
  const ready = canIndex(post.market, unprefixed(post.market, articleHref(post.market, post.category.slug, post.slug)));
  return {
    title,
    description,
    keywords: post.seo.keywords,
    alternates: { canonical: url, languages: undefined },
    robots: { index: ready, follow: true, googleBot: { index: ready, follow: true } },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: siteConfig.name,
      locale: countries[post.market].locale.replace("-", "_"),
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      ...(post.author ? { authors: [post.author.name] } : {}),
      tags: post.seo.keywords,
      images,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: images.map((i) => i.url),
    },
  };
}

function eventNode(event: EventDetails, post: NewsroomDetail, url: string) {
  const allDay = !event.startTime;
  const place = event.venue && (event.venue.name || event.venue.address || event.venue.city)
    ? {
        "@type": "Place",
        ...(event.venue.name ? { name: event.venue.name } : {}),
        address: {
          "@type": "PostalAddress",
          ...(event.venue.address ? { streetAddress: event.venue.address } : {}),
          ...(event.venue.city ? { addressLocality: event.venue.city } : {}),
          ...(event.venue.country ? { addressCountry: event.venue.country } : {}),
        },
      }
    : null;
  const online = event.onlineUrl ? { "@type": "VirtualLocation", url: event.onlineUrl } : null;
  const location = [place, online].filter(Boolean);
  return {
    "@type": "Event",
    "@id": url + "#event",
    name: post.title,
    description: post.seo.description || post.excerpt,
    startDate: allDay ? event.startDate : event.startsAt,
    endDate: allDay ? event.endDate || event.startDate : event.endsAt,
    eventAttendanceMode:
      event.attendance === "online"
        ? "https://schema.org/OnlineEventAttendanceMode"
        : event.attendance === "hybrid"
          ? "https://schema.org/MixedEventAttendanceMode"
          : "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    ...(location.length ? { location: location.length === 1 ? location[0] : location } : {}),
    ...(post.cover ? { image: [absoluteImage(post.cover.src)] } : {}),
    organizer: { "@type": "Organization", name: siteConfig.name, url: siteUrl },
    url,
  };
}

export function newsroomArticleJsonLd(post: NewsroomDetail) {
  const url = newsroomCanonical(post),
    image = post.seo.ogImage || post.cover?.src;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": post.category.slug === "blog" ? "BlogPosting" : "NewsArticle",
        "@id": url + "#article",
        headline: post.title,
        description: post.seo.description || post.excerpt,
        ...(image ? { image: [absoluteImage(image)] } : {}),
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        inLanguage: countries[post.market].locale,
        keywords: post.seo.keywords.join(", "),
        articleSection: post.category.name,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        ...(post.author ? { author: { "@type": "Person", name: post.author.name } } : {}),
        publisher: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteUrl,
          logo: { "@type": "ImageObject", url: siteUrl + "/brand/logo.png" },
        },
      },
      ...(post.eventDetails ? [eventNode(post.eventDetails, post, url)] : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: siteUrl + countryPath("/", post.market) },
          { name: "Newsroom", item: siteUrl + newsroomHref(post.market) },
          { name: post.category.name, item: siteUrl + categoryBase(post.market, post.category.slug) },
          { name: post.title, item: url },
        ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
      },
    ],
  };
}

/** Listing pages: canonical is the exact filtered/paginated URL of this market. */
export function listingMetadata({
  market,
  path,
  canonical,
  title,
  absoluteTitle = false,
  description,
  image,
}: {
  market: CountryCode;
  /** Unprefixed public path, e.g. /about/newsroom/events. */
  path: string;
  canonical: string;
  title: string;
  /** Skip the site-wide " | LOCATOR" title template. */
  absoluteTitle?: boolean;
  description: string;
  image?: { src: string; width: number; height: number; alt: string } | null;
}): Metadata {
  const ready = canIndex(market, path);
  const url = siteUrl + canonical;
  const images = image ? [{ url: absoluteImage(image.src), width: image.width, height: image.height, alt: image.alt }] : [];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: undefined },
    robots: { index: ready, follow: true, googleBot: { index: ready, follow: true } },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: siteConfig.name,
      locale: countries[market].locale.replace("-", "_"),
      images,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: images.map((i) => i.url) },
  };
}

