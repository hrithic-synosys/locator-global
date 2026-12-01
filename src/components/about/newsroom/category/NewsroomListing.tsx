/* eslint-disable @next/next/no-img-element -- Validated CMS media keeps its own host, as in the CMS preview. */
import Link from "next/link";
import type { CountryCode } from "@/config/countries";
import { newsroomHref } from "@/lib/cms-blog/urls";
import { cardDate, cardImage, durationLabel } from "@/lib/cms-newsroom/cards";
import type { NewsroomCard, Pagination } from "@/lib/cms-newsroom/types";
import { articleHref, listingPageHref, type NewsroomFilters } from "@/lib/cms-newsroom/urls";
import ContentState from "../ContentState";

const EASE = "cubic-bezier(.22,.61,.36,1)";

export type ListingCopy = {
  /** Page heading, e.g. the category name. */
  title: string;
  description?: string | null;
  /** Plural noun used in empty states, e.g. "articles" or "events". */
  noun: string;
  /** Call to action on the lead card. */
  lead: string;
  /** Chip on category cards (defaults to the category name). */
  chip?: string;
};

function meta(post: NewsroomCard) {
  if (post.eventDetails) return null;
  // Video-led items have no reading time worth showing.
  if (post.hasVideo && post.readingMinutes <= 1)
    return durationLabel(post.mainVideo?.durationSeconds) ? `Video · ${durationLabel(post.mainVideo?.durationSeconds)}` : "Video";
  return `${post.readingMinutes} min read`;
}

function Media({ post, priority }: { post: NewsroomCard; priority?: boolean }) {
  const image = cardImage(post);
  if (!image) return null;
  return (
    <img
      src={image.src}
      alt={image.alt}
      {...(post.cover ? { width: post.cover.width, height: post.cover.height } : {})}
      {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
      decoding="async"
      style={{ width: "100%", height: "100%" }}
    />
  );
}

function Play() {
  return (
    <span className="nl-play" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8 5v14l11-7L8 5Z" />
      </svg>
    </span>
  );
}

/**
 * A page of newsroom cards (one category or a collection). Pagination and
 * filtering are done by the CMS; this only renders the page it was given.
 */
export default function NewsroomListing({
  market,
  posts,
  pagination,
  filters,
  base,
  copy,
  showCategory = false,
  eventTabs = false,
}: {
  market: CountryCode;
  posts: NewsroomCard[];
  pagination: Pagination;
  filters: NewsroomFilters;
  /** Unfiltered listing URL (with the market prefix). */
  base: string;
  copy: ListingCopy;
  /** Collections mix categories: show each card's category chip. */
  showCategory?: boolean;
  /** Event categories: Upcoming / Past / All switch. */
  eventTabs?: boolean;
}) {
  const [lead, ...rest] = posts;
  const pageHref = (page: number) => listingPageHref(base, filters, page);
  const filtered = Boolean(filters.q || filters.tag || filters.featured !== undefined || filters.when);
  // Collections mix categories; a category page names its own category once in the heading.
  const chip = (post: NewsroomCard) => (showCategory ? post.category.name : copy.chip ?? post.category.name);
  const tabs: { label: string; when?: "upcoming" | "past" }[] = [
    { label: "Upcoming", when: "upcoming" },
    { label: "Past", when: "past" },
    { label: "All" },
  ];
  return (
    <section className="nl">
      <style href="nr-newsroomlisting-v1" precedence="medium">{`
        .nl { background:#fff; }
        .nl-wrap { max-width:var(--w-1180); margin:0 auto; padding:clamp(30px,4vw,54px) 28px 0; }
        .nl-head { margin:0 0 clamp(20px,2.6vw,30px); }
        .nl-kicker { display:block; margin-bottom:8px; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:#1360ee; }
        .nl-kicker a { color:inherit; text-decoration:none; } .nl-kicker a:hover { text-decoration:underline; }
        .nl-h1 { margin:0 0 10px; font-size:clamp(28px,3.4vw,44px); font-weight:800; line-height:1.12; letter-spacing:-.026em; color:#0b1220; }
        .nl-desc { margin:0; max-width:64ch; font-size:var(--f-15); line-height:1.7; color:#5b6474; }
        .nl-tabs { display:flex; gap:6px; flex-wrap:wrap; margin:18px 0 0; }
        .nl-tabs a { padding:8px 14px; border-radius:999px; font-size:13px; font-weight:650; text-decoration:none; color:#3a4558; background:#f2f5fa; border:1px solid #e2e8f2; }
        .nl-tabs a[aria-current='page'] { background:#1360ee; border-color:#1360ee; color:#fff; }
        .nl-filter { display:flex; align-items:center; flex-wrap:wrap; gap:10px; margin:14px 0 0; font-size:13px; color:#5b6474; }
        .nl-filter a { color:#1360ee; font-weight:650; text-decoration:none; }
        .nl-lead { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); gap:clamp(20px,2.8vw,40px); align-items:center; text-decoration:none; background:#fff; border:1px solid #e7ecf6; border-radius:20px; overflow:hidden; padding:clamp(18px,2vw,26px); transition:transform .22s ${EASE}, box-shadow .22s ${EASE}, border-color .22s ${EASE}; }
        .nl-lead:hover { transform:translateY(-3px); border-color:#d5e0f5; box-shadow:0 22px 48px -24px rgba(11,18,32,.4); }
        .nl-lead[data-media='no'] { grid-template-columns:1fr; }
        @media (max-width:860px) { .nl-lead { grid-template-columns:1fr; } }
        .nl-lead-media { position:relative; aspect-ratio:16/10; border-radius:14px; overflow:hidden; background:#eef3fb; order:2; }
        @media (max-width:860px) { .nl-lead-media { order:0; } }
        .nl-lead-media img, .nl-card-media img { object-fit:cover; transition:transform .4s ${EASE}; }
        .nl-lead:hover .nl-lead-media img { transform:scale(1.04); }
        .nl-lead-title { margin:12px 0; font-size:clamp(21px,2.2vw,32px); font-weight:800; line-height:1.2; letter-spacing:-.024em; color:#0b1220; }
        .nl-lead-excerpt { margin:0 0 16px; font-size:var(--f-14-5); line-height:1.7; color:#5b6474; max-width:58ch; }
        .nl-chip { display:inline-block; font-size:var(--f-10); font-weight:800; letter-spacing:.09em; text-transform:uppercase; color:#fff; background:#1360ee; padding:5px 10px; border-radius:6px; }
        .nl-meta { font-size:var(--f-12); color:#97a1b3; display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .nl-meta i { width:3px; height:3px; border-radius:50%; background:#c6cddb; }
        .nl-more { font-size:var(--f-13-5); font-weight:700; color:#1360ee; }
        .nl-lead:hover .nl-more, .nl-card:hover .nl-more { text-decoration:underline; }
        .nl-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:clamp(18px,2.2vw,26px); padding:clamp(24px,3vw,40px) 0 clamp(46px,5.5vw,80px); }
        @media (max-width:980px) { .nl-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @media (max-width:620px) { .nl-grid { grid-template-columns:1fr; } }
        .nl-card { display:flex; flex-direction:column; overflow:hidden; text-decoration:none; background:#fff; border:1px solid #e7ecf6; border-radius:16px; transition:transform .22s ${EASE}, box-shadow .22s ${EASE}, border-color .22s ${EASE}; }
        .nl-card:hover { transform:translateY(-3px); border-color:#d5e0f5; box-shadow:0 18px 40px -20px rgba(11,18,32,.35); }
        .nl-card-media { position:relative; aspect-ratio:16/10; background:#eef3fb; overflow:hidden; }
        .nl-card:hover .nl-card-media img { transform:scale(1.05); }
        .nl-card-media .nl-chip { position:absolute; left:12px; top:12px; z-index:2; }
        .nl-play { position:absolute; inset:0; margin:auto; z-index:2; width:46px; height:46px; border-radius:50%; display:grid; place-items:center; background:rgba(255,255,255,.92); color:#0b1220; box-shadow:0 8px 22px rgba(0,0,0,.35); }
        .nl-card-body { padding:18px 18px 20px; display:flex; flex-direction:column; flex:1; }
        .nl-card-title { margin:8px 0 9px; font-size:var(--f-15-5); font-weight:770; line-height:1.32; letter-spacing:-.016em; color:#0b1220; }
        .nl-card-excerpt { margin:0 0 14px; font-size:var(--f-13); line-height:1.62; color:#6b7484; flex:1; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
        .nl-pages { display:flex; align-items:center; gap:20px; padding-bottom:40px; font-size:14px; }
        .nl-pages a { color:#1360ee; font-weight:650; text-decoration:none; }
        @media (prefers-reduced-motion:reduce) { .nl * { transition:none !important; } }
      `}</style>
      <div className="nl-wrap">
        <header className="nl-head">
          <span className="nl-kicker">
            <Link href={newsroomHref(market)}>Newsroom</Link>
          </span>
          <h1 className="nl-h1">{copy.title}</h1>
          {copy.description && <p className="nl-desc">{copy.description}</p>}
          {eventTabs && (
            <nav className="nl-tabs" aria-label="Event dates">
              {tabs.map((tab) => (
                <Link
                  key={tab.label}
                  href={listingPageHref(base, { page: 1, q: filters.q, tag: filters.tag, ...(tab.when ? { when: tab.when } : {}) }, 1)}
                  aria-current={filters.when === tab.when ? "page" : undefined}
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
          )}
          {(filters.q || filters.tag) && (
            <p className="nl-filter">
              {filters.q && <span>Search: “{filters.q}”</span>}
              {filters.tag && <span>Tag: #{filters.tag}</span>}
              <Link href={listingPageHref(base, { page: 1, q: "", tag: "", ...(filters.when ? { when: filters.when } : {}) }, 1)}>
                Clear
              </Link>
            </p>
          )}
        </header>
        {lead ? (
          <Link
            href={articleHref(market, lead.category.slug, lead.slug)}
            className="nl-lead"
            data-media={cardImage(lead) ? "yes" : "no"}
          >
            <div>
              <span className="nl-chip">{chip(lead)}</span>
              <h2 className="nl-lead-title">{lead.title}</h2>
              <p className="nl-lead-excerpt">{lead.excerpt}</p>
              <p className="nl-meta" style={{ marginBottom: 14 }}>
                <time dateTime={lead.eventDetails ? lead.eventDetails.startDate : lead.publishedAt}>{cardDate(lead)}</time>
                {meta(lead) && (
                  <>
                    <i />
                    <span>{meta(lead)}</span>
                  </>
                )}
              </p>
              <span className="nl-more">{lead.hasVideo && !lead.eventDetails ? "Watch Video →" : copy.lead}</span>
            </div>
            {cardImage(lead) && (
              <div className="nl-lead-media">
                <Media post={lead} priority />
                {lead.hasVideo && <Play />}
              </div>
            )}
          </Link>
        ) : (
          <ContentState
            state="empty"
            title={filtered ? `No matching ${copy.noun}` : pagination.total ? `No ${copy.noun} on this page` : `No ${copy.noun} yet`}
            description={
              filtered
                ? `Try another filter or explore all published ${copy.noun}.`
                : pagination.total
                  ? `Explore the latest published ${copy.noun} from the first page.`
                  : `New ${copy.noun} will appear here once they are published. Explore the rest of our newsroom in the meantime.`
            }
            href={filtered || filters.page > 1 ? base : newsroomHref(market)}
            linkLabel={filtered || filters.page > 1 ? `View all ${copy.noun}` : "Explore the newsroom"}
          />
        )}
        <div className="nl-grid">
          {rest.map((post) => (
            <Link key={post.category.slug + "/" + post.slug} href={articleHref(market, post.category.slug, post.slug)} className="nl-card">
              {cardImage(post) && (
                <div className="nl-card-media">
                  <Media post={post} />
                  <span className="nl-chip">{chip(post)}</span>
                  {post.hasVideo && <Play />}
                </div>
              )}
              <div className="nl-card-body">
                {!cardImage(post) && <span className="nl-chip" style={{ alignSelf: "flex-start" }}>{chip(post)}</span>}
                <p className="nl-meta">
                  <time dateTime={post.eventDetails ? post.eventDetails.startDate : post.publishedAt}>{cardDate(post)}</time>
                  {meta(post) && (
                    <>
                      <i />
                      <span>{meta(post)}</span>
                    </>
                  )}
                </p>
                <h2 className="nl-card-title">{post.title}</h2>
                <p className="nl-card-excerpt">{post.excerpt}</p>
                <span className="nl-more">{post.hasVideo && !post.eventDetails ? "Watch Video →" : "Read More →"}</span>
              </div>
            </Link>
          ))}
        </div>
        {posts.length > 0 && pagination.pages > 1 && (
          <nav aria-label={`${copy.title} pagination`} className="nl-pages">
            {pagination.page > 1 && (
              <Link rel="prev" href={pageHref(pagination.page - 1)}>
                Previous
              </Link>
            )}
            <span>
              Page {pagination.page} of {pagination.pages}
            </span>
            {pagination.page < pagination.pages && (
              <Link rel="next" href={pageHref(pagination.page + 1)}>
                Next
              </Link>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
