import { isCountryCode, type CountryCode } from "../../config/countries";
import type { TextBlock } from "../cms-blog/types";
import { mediaUrl as resolveMediaUrl, safeHref } from "../cms-blog/urls";
import {
  CORE_FIELDS,
  FIELD_GROUPS,
  type CategoryFields,
  type CustomerProfile,
  type DocumentData,
  type EventDetails,
  type EventSession,
  type EventVenue,
  type ExternalSource,
  type GroupMode,
  type ImageData,
  type NewsroomBlock,
  type NewsroomCard,
  type NewsroomCategories,
  type NewsroomCategory,
  type NewsroomDetail,
  type NewsroomList,
  type NewsroomLocation,
  type NewsroomSlug,
  type ReleaseNotes,
  type ReleaseNotesSummary,
  type TagRef,
  type VideoData,
} from "./types";

/**
 * Strict boundary for the CMS newsroom API. Anything out of scope (another
 * market or category, unpublished, malformed, unsafe links) fails the whole
 * payload, and the caller shows a temporary-unavailability state instead of
 * guessing. Unknown extra fields are ignored so the CMS can add fields first.
 */
export class NewsroomPayloadError extends Error {
  constructor() {
    super("CMS newsroom returned an invalid or out-of-scope payload");
    this.name = "NewsroomPayloadError";
  }
}
const fail = (): never => {
  throw new NewsroomPayloadError();
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const YOUTUBE_ID = /^[A-Za-z0-9_-]{6,20}$/;
// Servers' clocks may differ slightly; the CMS only returns published content.
const CLOCK_SKEW_MS = 5 * 60 * 1000;

const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : fail();
const str = (v: unknown): string => (typeof v === "string" ? v : fail());
const arr = (v: unknown, max = 10000): unknown[] =>
  Array.isArray(v) && v.length <= max ? v : fail();
const num = (v: unknown, min = 0): number =>
  typeof v === "number" && Number.isFinite(v) && v >= min ? v : fail();
const integer = (v: unknown, min = 0): number =>
  Number.isInteger(num(v, min)) ? (v as number) : fail();
const bool = (v: unknown): boolean => (typeof v === "boolean" ? v : fail());
const date = (v: unknown): string =>
  Number.isFinite(Date.parse(str(v))) ? (v as string) : fail();
const slug = (v: unknown): string =>
  SLUG.test(str(v)) && (v as string).length <= 240 ? (v as string) : fail();
const strings = (v: unknown, max?: number): string[] => arr(v, max).map(str);
/** Optional string: absent or null both mean "not set". */
const optional = (v: unknown): string | undefined =>
  v === undefined || v === null ? undefined : str(v);
const nullableString = (v: unknown): string | null =>
  v === undefined || v === null ? null : str(v);
const nullableDate = (v: unknown): string | null =>
  v === undefined || v === null ? null : date(v);
const oneOf = <T extends string>(v: unknown, values: readonly T[]): T =>
  (values as readonly unknown[]).includes(v) ? (v as T) : fail();
/** Adds `key` only when the value is set, keeping objects free of undefined. */
const opt = <K extends string>(key: K, value: string | undefined) =>
  (value === undefined ? {} : { [key]: value }) as Partial<Record<K, string>>;

function media(value: string, base: string): string {
  try {
    return resolveMediaUrl(value, base);
  } catch {
    return fail();
  }
}
/** Plain https links only (no credentials, no other schemes). */
function httpsUrl(v: unknown): string {
  const value = str(v);
  return /^https:\/\//i.test(value) && safeHref(value) ? value : fail();
}

function image(v: unknown, base: string): ImageData {
  const o = obj(v);
  return {
    src: media(str(o.src), base),
    alt: str(o.alt),
    width: num(o.width, 1),
    height: num(o.height, 1),
    ...(o.caption === undefined || o.caption === null
      ? {}
      : { caption: str(o.caption) }),
  };
}
const nullableImage = (v: unknown, base: string) =>
  v === undefined || v === null ? null : image(v, base);

function table(v: unknown) {
  const o = obj(v);
  const head = strings(o.head),
    rows = arr(o.rows).map((r) => strings(r));
  if (rows.some((r) => head.length > 0 && r.length !== head.length)) fail();
  return { head, rows, ...opt("caption", optional(o.caption)) };
}

// ───────────────────────── field groups ─────────────────────────

export function video(v: unknown, base: string): VideoData {
  const o = obj(v),
    source = oneOf(o.source, ["url", "upload"] as const),
    provider = oneOf(o.provider, ["youtube", "vimeo", "file", "other"] as const);
  const raw = str(o.url);
  // Uploads are CMS files; links must be https. The provider is derived by
  // the CMS from the URL, so a mismatch means a corrupted record.
  const url =
    source === "upload"
      ? /^\/uploads\/videos\//.test(raw) || /^https?:\/\/[^/]+\/uploads\/videos\//i.test(raw)
        ? media(raw, base)
        : fail()
      : httpsUrl(raw);
  if ((source === "upload") !== (provider === "file")) fail();
  const youtubeId = optional(o.youtubeId);
  if (provider === "youtube" && (!youtubeId || !YOUTUBE_ID.test(youtubeId))) fail();
  if (provider !== "youtube" && youtubeId !== undefined) fail();
  return {
    source,
    url,
    provider,
    ...opt("youtubeId", youtubeId),
    poster: nullableImage(o.poster, base),
    ...(o.durationSeconds === undefined || o.durationSeconds === null
      ? {}
      : { durationSeconds: integer(o.durationSeconds, 1) }),
    ...opt("mimeType", optional(o.mimeType)),
    ...opt("title", optional(o.title)),
  };
}
const nullableVideo = (v: unknown, base: string) =>
  v === undefined || v === null ? null : video(v, base);

function documentData(v: unknown, base: string): DocumentData {
  const o = obj(v),
    raw = str(o.src);
  if (!/^\/uploads\/documents\//.test(raw) && !/^https?:\/\/[^/]+\/uploads\/documents\//i.test(raw))
    fail();
  return {
    src: media(raw, base),
    title: str(o.title),
    fileName: str(o.fileName),
    mimeType: oneOf(o.mimeType, ["application/pdf"] as const),
    size: integer(o.size, 1),
  };
}

function externalSource(v: unknown, base: string): ExternalSource | null {
  if (v === undefined || v === null) return null;
  const o = obj(v);
  return {
    publication: str(o.publication),
    logo: nullableImage(o.logo, base),
    url: httpsUrl(o.url),
    publishedAt: nullableDate(o.publishedAt),
  };
}

function customerProfile(v: unknown, base: string): CustomerProfile | null {
  if (v === undefined || v === null) return null;
  const o = obj(v),
    q = o.quote === undefined || o.quote === null ? null : obj(o.quote);
  return {
    company: str(o.company),
    logo: nullableImage(o.logo, base),
    ...opt("industry", optional(o.industry)),
    ...opt("country", optional(o.country)),
    ...(o.website === undefined || o.website === null
      ? {}
      : { website: httpsUrl(o.website) }),
    quote: q
      ? {
          text: str(q.text),
          ...opt("person", optional(q.person)),
          ...opt("role", optional(q.role)),
        }
      : null,
    metrics: arr(o.metrics ?? [], 6).map((m) => {
      const x = obj(m);
      return { value: str(x.value), label: str(x.label) };
    }),
  };
}

function releaseSummary(v: unknown): ReleaseNotesSummary | null {
  if (v === undefined || v === null) return null;
  const o = obj(v);
  return {
    version: str(o.version),
    releaseDate: nullableDate(o.releaseDate),
    products: strings(o.products ?? [], 10),
  };
}
function releaseNotes(v: unknown): ReleaseNotes | null {
  const summary = releaseSummary(v);
  if (!summary) return null;
  return {
    ...summary,
    changes: arr(obj(v).changes, 100).map((c) => {
      const o = obj(c);
      return {
        type: oneOf(o.type, ["feature", "improvement", "fix"] as const),
        text: str(o.text),
      };
    }),
  };
}

const localDate = (v: unknown) =>
  DATE_ONLY.test(str(v)) && Number.isFinite(Date.parse(v as string))
    ? (v as string)
    : fail();
const optionalDate = (v: unknown) =>
  v === undefined || v === null ? undefined : localDate(v);
const optionalTime = (v: unknown) =>
  v === undefined || v === null ? undefined : TIME.test(str(v)) ? (v as string) : fail();

function venue(v: unknown): EventVenue | null {
  if (v === undefined || v === null) return null;
  const o = obj(v);
  return {
    ...opt("name", optional(o.name)),
    ...opt("address", optional(o.address)),
    ...opt("city", optional(o.city)),
    ...opt("country", optional(o.country)),
    ...(o.mapUrl === undefined || o.mapUrl === null ? {} : { mapUrl: httpsUrl(o.mapUrl) }),
    ...opt("hall", optional(o.hall)),
    ...opt("stand", optional(o.stand)),
  };
}

function eventDetails(v: unknown): EventDetails | null {
  if (v === undefined || v === null) return null;
  const o = obj(v);
  const timezone = str(o.timezone);
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
  } catch {
    fail();
  }
  const startsAt = date(o.startsAt),
    endsAt = date(o.endsAt);
  if (Date.parse(endsAt) < Date.parse(startsAt)) fail();
  const sessions: EventSession[] = arr(o.sessions ?? [], 20).map((s) => {
    const x = obj(s);
    return {
      title: str(x.title),
      startDate: localDate(x.startDate),
      ...opt("endDate", optionalDate(x.endDate)),
      ...opt("startTime", optionalTime(x.startTime)),
      ...opt("endTime", optionalTime(x.endTime)),
      venue: venue(x.venue),
    };
  });
  return {
    timezone,
    startDate: localDate(o.startDate),
    ...opt("endDate", optionalDate(o.endDate)),
    ...opt("startTime", optionalTime(o.startTime)),
    ...opt("endTime", optionalTime(o.endTime)),
    timeTba: o.timeTba === undefined || o.timeTba === null ? false : bool(o.timeTba),
    startsAt,
    endsAt,
    attendance: oneOf(o.attendance, ["in_person", "online", "hybrid"] as const),
    venue: venue(o.venue),
    ...(o.onlineUrl === undefined || o.onlineUrl === null ? {} : { onlineUrl: httpsUrl(o.onlineUrl) }),
    ...(o.registrationUrl === undefined || o.registrationUrl === null
      ? {}
      : { registrationUrl: httpsUrl(o.registrationUrl) }),
    sessions,
  };
}

// ───────────────────────── blocks ─────────────────────────

function block(v: unknown, base: string, nested = false): NewsroomBlock {
  const o = obj(v),
    key = o._key === undefined ? {} : { _key: str(o._key) };
  switch (o.type) {
    case "heading":
      if (![2, 3].includes(o.level as number)) fail();
      if (o.hideFromToc !== undefined && typeof o.hideFromToc !== "boolean") fail();
      return {
        ...key,
        type: "heading",
        level: o.level as 2 | 3,
        html: str(o.html),
        anchor: optional(o.anchor),
        tocLabel: optional(o.tocLabel),
        hideFromToc: o.hideFromToc as boolean | undefined,
      };
    case "p":
      return { ...key, type: "p", html: str(o.html) };
    case "quote":
      return { ...key, type: "quote", html: str(o.html), cite: optional(o.cite) };
    case "ul":
      if (o.style !== undefined && !["bullet", "check"].includes(str(o.style))) fail();
      return {
        ...key,
        type: "ul",
        items: strings(o.items),
        style: o.style as "bullet" | "check" | undefined,
      };
    case "ol":
      return { ...key, type: "ol", items: strings(o.items) };
  }
  if (nested) return fail();
  switch (o.type) {
    case "image":
      return { ...key, type: "image", image: image(o.image, base) };
    case "table":
      return { ...key, type: "table", ...table(o) };
    case "overlay": {
      if (!["left", "right"].includes(str(o.align))) fail();
      const c = o.cta === undefined ? undefined : obj(o.cta);
      if (c && !safeHref(str(c.href))) fail();
      return {
        ...key,
        type: "overlay",
        align: o.align as "left" | "right",
        image: image(o.image, base),
        kicker: optional(o.kicker),
        blocks: arr(o.blocks).map((b) => block(b, base, true)) as TextBlock[],
        ...(c ? { cta: { label: str(c.label), href: str(c.href) } } : {}),
      };
    }
    case "split": {
      if (
        !["left", "right"].includes(str(o.mediaSide)) ||
        (o.tone !== undefined && !["plain", "tint"].includes(str(o.tone)))
      )
        fail();
      const m = obj(o.media);
      if (!["image", "table"].includes(str(m.kind))) fail();
      return {
        ...key,
        type: "split",
        mediaSide: o.mediaSide as "left" | "right",
        tone: o.tone as "plain" | "tint" | undefined,
        kicker: optional(o.kicker),
        media:
          m.kind === "image"
            ? { kind: "image", image: image(m.image, base) }
            : { kind: "table", table: table(m.table) },
        blocks: arr(o.blocks).map((b) => block(b, base, true)) as TextBlock[],
      };
    }
    case "video":
      return { ...key, type: "video", video: video(o.video, base), ...opt("caption", optional(o.caption)) };
    case "carousel": {
      const images = arr(o.images, 20).map((i) => image(i, base));
      if (!images.length) fail();
      return {
        ...key,
        type: "carousel",
        images,
        ...(o.autoplay === undefined ? {} : { autoplay: bool(o.autoplay) }),
        ...(o.aspect === undefined
          ? {}
          : { aspect: oneOf(o.aspect, ["auto", "16:9", "4:3", "1:1"] as const) }),
      };
    }
    case "linkCard":
      return {
        ...key,
        type: "linkCard",
        url: httpsUrl(o.url),
        title: str(o.title),
        ...opt("description", optional(o.description)),
        ...opt("source", optional(o.source)),
        image: nullableImage(o.image, base),
      };
    case "document":
      return { ...key, type: "document", document: documentData(o.document, base) };
    case "eventDetails":
      return { ...key, type: "eventDetails" };
    case "mainVideo":
      return { ...key, type: "mainVideo" };
    default:
      return fail();
  }
}

// ───────────────────────── categories ─────────────────────────

const MODES = ["off", "optional", "required"] as const;
function fields(v: unknown): CategoryFields {
  const o = obj(v),
    core = obj(o.core),
    groups = obj(o.groups);
  return {
    core: Object.fromEntries(CORE_FIELDS.map((k) => [k, oneOf(core[k], MODES)])) as Record<
      (typeof CORE_FIELDS)[number],
      GroupMode
    >,
    groups: Object.fromEntries(FIELD_GROUPS.map((k) => [k, oneOf(groups[k], MODES)])) as Record<
      (typeof FIELD_GROUPS)[number],
      GroupMode
    >,
  };
}

function category(v: unknown, base: string): NewsroomCategory {
  const o = obj(v);
  return {
    id: str(o.id),
    name: str(o.name),
    slug: slug(o.slug),
    description: nullableString(o.description),
    seoTitle: nullableString(o.seoTitle),
    seoDescription: nullableString(o.seoDescription),
    heroImage: nullableImage(o.heroImage, base),
    sortOrder: num(o.sortOrder, -Number.MAX_VALUE),
    showInNewsroom: bool(o.showInNewsroom),
    fields: fields(o.fields),
    ...(o.articleCount === undefined ? {} : { articleCount: integer(o.articleCount) }),
  };
}

const envelope = (v: unknown) => {
  const o = obj(v);
  if (o.success !== true) fail();
  return o;
};
function unique<T>(items: T[], key: (item: T) => string): T[] {
  if (new Set(items.map(key)).size !== items.length) fail();
  return items;
}

export function parseCategories(v: unknown, base: string): NewsroomCategories {
  const o = envelope(v);
  const items = unique(arr(o.items, 200).map((c) => category(c, base)), (c) => c.slug);
  for (const item of items) if (item.articleCount === undefined) fail();
  const totals = { all: -1, videos: -1 };
  for (const c of arr(o.collections, 10)) {
    const x = obj(c),
      name = x.slug;
    if (name === "all" || name === "videos") totals[name] = integer(x.articleCount);
  }
  if (totals.all < 0 || totals.videos < 0 || totals.videos > totals.all) fail();
  return { items, collections: totals };
}

export function parseCategory(v: unknown, base: string, expected: string): NewsroomCategory {
  const item = category(envelope(v).category, base);
  if (item.slug !== expected) fail();
  return item;
}

// ───────────────────────── articles ─────────────────────────

type Scope = { market: CountryCode; category?: string; videosOnly?: boolean };

function tags(v: unknown): TagRef[] {
  // Display-only: an unpopulated reference (plain id) or a malformed tag is
  // skipped rather than taking the whole article offline.
  return arr(v ?? [], 50).flatMap((t) => {
    const o = t && typeof t === "object" ? (t as Record<string, unknown>) : null;
    return o &&
      typeof o.id === "string" &&
      typeof o.name === "string" &&
      typeof o.slug === "string" &&
      SLUG.test(o.slug) &&
      o.slug.length <= 120
      ? [{ id: o.id, name: o.name, slug: o.slug }]
      : [];
  });
}

function card(v: unknown, base: string, scope: Scope) {
  const o = obj(v),
    c = obj(o.category);
  if (!isCountryCode(scope.market) || o.market !== scope.market) fail();
  const categorySlug = slug(c.slug);
  if (scope.category !== undefined && categorySlug !== scope.category) fail();
  if (o.status !== undefined && o.status !== "published") fail();
  const publishedAt = date(o.publishedAt);
  if (Date.parse(publishedAt) > Date.now() + CLOCK_SKEW_MS) fail();
  const mainVideo = nullableVideo(o.mainVideo, base);
  const hasVideo = bool(o.hasVideo);
  if (hasVideo !== Boolean(mainVideo)) fail();
  if (scope.videosOnly && !mainVideo) fail();
  const result: NewsroomCard = {
    id: str(o.id),
    slug: slug(o.slug),
    market: scope.market,
    title: str(o.title),
    excerpt: str(o.excerpt),
    category: { id: str(c.id), name: str(c.name), slug: categorySlug },
    tags: tags(o.tags),
    publishedAt,
    readingMinutes: integer(o.readingMinutes),
    cover: nullableImage(o.cover, base),
    isFeatured: bool(o.isFeatured),
    hasVideo,
    mainVideo,
    externalSource: externalSource(o.externalSource, base),
    customerProfile: customerProfile(o.customerProfile, base),
    eventDetails: eventDetails(o.eventDetails),
    releaseNotes: releaseSummary(o.releaseNotes),
  };
  return { o, card: result };
}

function list(v: unknown, base: string, scope: Scope): NewsroomList {
  const o = envelope(v),
    p = obj(o.pagination),
    items = unique(
      arr(o.items, 50).map((i) => card(i, base, scope).card),
      (i) => i.category.slug + "/" + i.slug
    );
  const pagination = {
    page: integer(p.page, 1),
    limit: integer(p.limit, 1),
    total: integer(p.total),
    pages: integer(p.pages),
  };
  if (
    pagination.limit > 50 ||
    pagination.pages !== Math.ceil(pagination.total / pagination.limit) ||
    items.length > pagination.limit
  )
    fail();
  return { items, pagination };
}

export const parseCategoryList = (
  v: unknown,
  base: string,
  market: CountryCode,
  expected: string
) => {
  const result = list(v, base, { market, category: expected });
  return { ...result, category: parseCategory({ success: true, category: obj(v).category }, base, expected) };
};

export const parseCollectionList = (
  v: unknown,
  base: string,
  market: CountryCode,
  collection: "all" | "videos"
): NewsroomList => {
  if (obj(v).collection !== collection) fail();
  return list(v, base, { market, videosOnly: collection === "videos" });
};

/** Related cards may come from any visible category (editor picks). */
export const parseCards = (v: unknown, base: string, market: CountryCode): NewsroomCard[] =>
  unique(
    arr(envelope(v).items, 50).map((i) => card(i, base, { market }).card),
    (i) => i.category.slug + "/" + i.slug
  );

export function parseDetail(
  v: unknown,
  base: string,
  market: CountryCode,
  expectedCategory: string
): NewsroomDetail {
  const raw = obj(envelope(v).article);
  const { o, card: c } = card(raw, base, { market, category: expectedCategory });
  if (o.contentVersion !== 2 && o.contentVersion !== 3) fail();
  const seo = obj(o.seo),
    a = o.author === null || o.author === undefined ? null : obj(o.author),
    s = o.summary === null || o.summary === undefined ? null : obj(o.summary);
  if (s && !["truck", "pin", "chart"].includes(str(s.icon))) fail();
  const canonicalUrl = optional(seo.canonicalUrl);
  if (canonicalUrl && (!safeHref(canonicalUrl) || !/^https?:\/\//.test(canonicalUrl))) fail();
  return {
    ...c,
    updatedAt: date(o.updatedAt),
    contentVersion: o.contentVersion as 2 | 3,
    author: a
      ? {
          name: str(a.name),
          role: a.role == null ? null : str(a.role),
          avatar: a.avatar == null ? null : image(a.avatar, base),
        }
      : null,
    summary: s
      ? {
          heading: s.heading == null ? null : str(s.heading),
          text: str(s.text),
          icon: s.icon as "truck" | "pin" | "chart",
        }
      : null,
    seo: {
      title: str(seo.title),
      description: str(seo.description),
      keywords: strings(seo.keywords ?? []),
      ...(canonicalUrl ? { canonicalUrl } : {}),
      ...(seo.ogImage ? { ogImage: media(str(seo.ogImage), base) } : {}),
    },
    content: arr(o.content, 200).map((b) => block(b, base)),
    releaseNotes: releaseNotes(o.releaseNotes),
    documents: arr(o.documents ?? [], 10).map((d) => documentData(d, base)),
  };
}

export function parseSlugs(v: unknown, market: CountryCode): NewsroomSlug[] {
  return unique(
    arr(envelope(v).items, 50000).map((i) => {
      const o = obj(i);
      if (!isCountryCode(market) || o.market !== market) fail();
      return {
        slug: slug(o.slug),
        category: slug(o.category),
        market,
        updatedAt: date(o.updatedAt),
      };
    }),
    (i) => i.category + "/" + i.slug
  );
}

export function parseLocation(v: unknown): NewsroomLocation {
  const o = envelope(v);
  return { category: slug(o.category), ...(o.article === undefined ? {} : { article: slug(o.article) }) };
}
