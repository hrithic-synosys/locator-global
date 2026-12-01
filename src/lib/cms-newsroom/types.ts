import type { CountryCode } from "../../config/countries";
import type {
  ArticleAuthor,
  ArticleSummary,
  BlogBlock,
  ImageData,
  Pagination,
} from "../cms-blog/types";

/**
 * Newsroom public contract (CMS content version 3). Keep in sync with the CMS
 * backend's services/newsroom.service.ts and models/Article.ts.
 *
 * Categories are data: a category decides which structured field groups its
 * articles carry. The website renders whatever groups an article has.
 */

export type { ImageData, Pagination };

export const FIELD_GROUPS = [
  "mainVideo",
  "externalSource",
  "releaseNotes",
  "customerProfile",
  "eventDetails",
  "documents",
] as const;
export type FieldGroup = (typeof FIELD_GROUPS)[number];
export const CORE_FIELDS = ["body", "author", "cover"] as const;
export type CoreField = (typeof CORE_FIELDS)[number];
export type GroupMode = "off" | "optional" | "required";

export type CategoryFields = {
  core: Record<CoreField, GroupMode>;
  groups: Record<FieldGroup, GroupMode>;
};

export type NewsroomCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  heroImage: ImageData | null;
  sortOrder: number;
  showInNewsroom: boolean;
  fields: CategoryFields;
  /** Published articles in this market (category list only). */
  articleCount?: number;
};

export type NewsroomCategories = {
  items: NewsroomCategory[];
  /** Published articles in newsroom categories: all, and those with a main video. */
  collections: { all: number; videos: number };
};

export type CategoryRef = { id: string; name: string; slug: string };
export type TagRef = { id: string; name: string; slug: string };

export type VideoProvider = "youtube" | "vimeo" | "file" | "other";
export type VideoData = {
  source: "url" | "upload";
  /** https link, or the CMS file URL for uploads. */
  url: string;
  provider: VideoProvider;
  youtubeId?: string;
  poster: ImageData | null;
  durationSeconds?: number;
  mimeType?: string;
  title?: string;
};

export type DocumentData = {
  src: string;
  title: string;
  fileName: string;
  mimeType: "application/pdf";
  size: number;
};

export type ExternalSource = {
  publication: string;
  logo: ImageData | null;
  url: string;
  publishedAt: string | null;
};

export type ReleaseChangeType = "feature" | "improvement" | "fix";
export type ReleaseNotesSummary = {
  version: string;
  releaseDate: string | null;
  products: string[];
};
export type ReleaseNotes = ReleaseNotesSummary & {
  changes: { type: ReleaseChangeType; text: string }[];
};

export type CustomerProfile = {
  company: string;
  logo: ImageData | null;
  industry?: string;
  country?: string;
  website?: string;
  quote: { text: string; person?: string; role?: string } | null;
  metrics: { value: string; label: string }[];
};

export type EventVenue = {
  name?: string;
  address?: string;
  city?: string;
  country?: string;
  mapUrl?: string;
  hall?: string;
  stand?: string;
};
export type EventSession = {
  title: string;
  startDate: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  venue: EventVenue | null;
};
export type EventAttendance = "in_person" | "online" | "hybrid";
export type EventDetails = {
  /** IANA time zone the local dates and times are written in. */
  timezone: string;
  /** Local calendar dates, YYYY-MM-DD. */
  startDate: string;
  endDate?: string;
  /** Local times, HH:mm. Absent = all day (or to be announced). */
  startTime?: string;
  endTime?: string;
  timeTba: boolean;
  /** UTC instants derived by the CMS. */
  startsAt: string;
  endsAt: string;
  attendance: EventAttendance;
  venue: EventVenue | null;
  onlineUrl?: string;
  registrationUrl?: string;
  sessions: EventSession[];
};

export type CarouselAspect = "auto" | "16:9" | "4:3" | "1:1";
/** v3 blocks; every v2 block is unchanged. */
export type NewsroomOnlyBlock =
  | { _key?: string; type: "video"; video: VideoData; caption?: string }
  | {
      _key?: string;
      type: "carousel";
      images: ImageData[];
      autoplay?: boolean;
      aspect?: CarouselAspect;
    }
  | {
      _key?: string;
      type: "linkCard";
      url: string;
      title: string;
      description?: string;
      source?: string;
      image: ImageData | null;
    }
  | { _key?: string; type: "document"; document: DocumentData }
  /** Shows the article's event details at this position. */
  | { _key?: string; type: "eventDetails" }
  /** Shows the article's main video at this position. */
  | { _key?: string; type: "mainVideo" };
export type NewsroomBlock = BlogBlock | NewsroomOnlyBlock;

export type NewsroomCard = {
  id: string;
  slug: string;
  market: CountryCode;
  title: string;
  excerpt: string;
  category: CategoryRef;
  tags: TagRef[];
  publishedAt: string;
  readingMinutes: number;
  cover: ImageData | null;
  isFeatured: boolean;
  hasVideo: boolean;
  mainVideo: VideoData | null;
  externalSource: ExternalSource | null;
  customerProfile: CustomerProfile | null;
  eventDetails: EventDetails | null;
  releaseNotes: ReleaseNotesSummary | null;
};

export type NewsroomSeo = {
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl?: string;
  ogImage?: string;
};

export type NewsroomDetail = Omit<NewsroomCard, "releaseNotes"> & {
  updatedAt: string;
  contentVersion: 2 | 3;
  author: ArticleAuthor | null;
  summary: ArticleSummary | null;
  seo: NewsroomSeo;
  content: NewsroomBlock[];
  releaseNotes: ReleaseNotes | null;
  documents: DocumentData[];
};

export type NewsroomList = { items: NewsroomCard[]; pagination: Pagination };
export type NewsroomCategoryList = NewsroomList & { category: NewsroomCategory };
export type NewsroomSlug = {
  slug: string;
  category: string;
  market: CountryCode;
  updatedAt: string;
};
/** Where an old category/article URL lives now. */
export type NewsroomLocation = { category: string; article?: string };
export type NewsroomWhen = "upcoming" | "past";
export type NewsroomCollection = "all" | "videos";
