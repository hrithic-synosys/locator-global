import type { CmsCard } from "../cms-blog/types";
import { dateLabel } from "../cms-blog/urls";
import { articleHref } from "./urls";
import type { EventDetails, NewsroomCard, VideoData } from "./types";

/** Board chip colours of the built-in categories; others use the brand blue. */
const BOARD_CATEGORY = {
  blog: "blog",
  "company-news": "company",
  "product-updates": "product",
  events: "events",
  "customer-stories": "stories",
  "media-coverage": "media",
} as const;
export type BoardCategory = (typeof BOARD_CATEGORY)[keyof typeof BOARD_CATEGORY] | "videos";
export const boardCategory = (slug: string): BoardCategory =>
  (BOARD_CATEGORY as Record<string, BoardCategory>)[slug] ?? "product";

const UTC_DAY = { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" } as const;
/** Local calendar date (YYYY-MM-DD) without any time-zone conversion. */
const localDay = (value: string, options: Intl.DateTimeFormatOptions = UTC_DAY) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", options);

/** "8 Dec 2026", "8 – 12 Dec 2026", "28 Nov – 2 Dec 2026", "30 Dec 2026 – 2 Jan 2027". */
export function eventDateLabel(event: Pick<EventDetails, "startDate" | "endDate">): string {
  const { startDate, endDate } = event;
  if (!endDate || endDate === startDate) return localDay(startDate);
  const [sy, sm] = startDate.split("-"),
    [ey, em] = endDate.split("-");
  if (sy !== ey) return `${localDay(startDate)} – ${localDay(endDate)}`;
  if (sm !== em)
    return `${localDay(startDate, { day: "numeric", month: "short", timeZone: "UTC" })} – ${localDay(endDate)}`;
  return `${localDay(startDate, { day: "numeric", timeZone: "UTC" })} – ${localDay(endDate)}`;
}

/** "14:00 – 16:30 (GST)"-style time line, or null for all-day / TBA. */
export function eventTimeLabel(event: EventDetails): string | null {
  if (event.timeTba) return "Time to be announced";
  if (!event.startTime) return null;
  const zone = (() => {
    try {
      return (
        new Intl.DateTimeFormat("en-US", { timeZone: event.timezone, timeZoneName: "short" })
          .formatToParts(new Date(event.startsAt))
          .find((p) => p.type === "timeZoneName")?.value ?? event.timezone
      );
    } catch {
      return event.timezone;
    }
  })();
  return `${event.startTime}${event.endTime ? ` – ${event.endTime}` : ""} (${zone})`;
}

export const isUpcoming = (event: EventDetails, now = Date.now()) => Date.parse(event.endsAt) >= now;

export function durationLabel(seconds?: number): string | undefined {
  if (!seconds) return undefined;
  const h = Math.floor(seconds / 3600),
    m = Math.floor((seconds % 3600) / 60),
    s = seconds % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0"),
    ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Poster for a video: its own poster, else the YouTube thumbnail. */
export function videoPoster(video: VideoData | null): { src: string; alt: string } | null {
  if (!video) return null;
  if (video.poster) return { src: video.poster.src, alt: video.poster.alt };
  if (video.provider === "youtube" && video.youtubeId)
    return { src: `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`, alt: "" };
  return null;
}

/** Card image: the cover, else the main video's poster. */
export function cardImage(card: NewsroomCard): { src: string; alt: string } | null {
  if (card.cover) return { src: card.cover.src, alt: card.cover.alt };
  return videoPoster(card.mainVideo);
}

/** Date shown on a card: the event date for events, else the publication date. */
export const cardDate = (card: NewsroomCard) =>
  card.eventDetails ? eventDateLabel(card.eventDetails) : dateLabel(card.publishedAt);

/** A newsroom card in the board's card shape (see NewsroomBoard's NewsItem). */
export function boardCard(card: NewsroomCard) {
  const image = cardImage(card);
  return {
    id: card.category.slug + "/" + card.id,
    category: boardCategory(card.category.slug),
    tag: card.category.name,
    title: card.title,
    excerpt: card.excerpt,
    image: image?.src || "",
    alt: image?.alt || "",
    date: cardDate(card),
    href: articleHref(card.market, card.category.slug, card.slug),
    cms: true,
    video: card.hasVideo,
    ...(card.mainVideo?.durationSeconds ? { duration: durationLabel(card.mainVideo.durationSeconds) } : {}),
  };
}

/** Blog teasers on commercial pages keep the established Blog card shape. */
export const teaserCmsCard = (card: NewsroomCard): CmsCard => ({
  id: card.id,
  market: card.market,
  slug: card.slug,
  title: card.title,
  excerpt: card.excerpt,
  format: "article",
  category: { id: card.category.id, name: card.category.name, slug: "blog" },
  publishedAt: card.publishedAt,
  readingMinutes: card.readingMinutes,
  banner: card.cover,
});
