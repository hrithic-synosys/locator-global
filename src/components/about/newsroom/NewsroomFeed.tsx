/* eslint-disable @next/next/no-img-element -- Validated CMS media keeps its own host. */
import Link from "next/link";
import type { CountryCode } from "@/config/countries";
import type { NewsroomResource } from "@/lib/cms-newsroom/resource";
import type { NewsroomList } from "@/lib/cms-newsroom/types";
import { boardCard } from "@/lib/cms-newsroom/cards";
import { newsroomHref } from "@/lib/cms-blog/urls";
import { NewsroomCard } from "./NewsroomBoard";
import ContentState from "./ContentState";

/**
 * Newsroom hub feeds from the CMS newsroom API (server component).
 * - "all": the latest story large (an editor-featured one first), then a grid.
 * - "grid": one category or collection as board cards.
 * - "teasers": the Blog column of "Videos and Blogs", paginated by ?blogPage.
 * A null list (the category was hidden meanwhile) is shown as empty.
 */
export default async function NewsroomFeed({
  resource,
  market,
  variant,
  noun = "articles",
  name,
}: {
  resource: Promise<NewsroomResource<NewsroomList | null>>;
  market: CountryCode;
  variant: "all" | "grid" | "teasers";
  /** Plural noun for the empty state, e.g. "events". */
  noun?: string;
  /** Section name for the unavailable state, e.g. "Events". */
  name?: string;
}) {
  const result = await resource;
  if (result.status === "unavailable")
    return (
      <ContentState
        state="unavailable"
        title={name ? `${name} temporarily unavailable` : undefined}
        description={name ? `We’re having trouble loading ${noun} right now. Please try again shortly.` : undefined}
      />
    );
  const items = result.data?.items ?? [];
  const pagination = result.data?.pagination ?? { page: 1, limit: 1, total: 0, pages: 0 };
  if (!items.length)
    return (
      <ContentState
        state="empty"
        title={pagination.total ? `No ${noun} on this page` : `No ${noun} yet`}
        description={
          pagination.total
            ? `Explore the latest published ${noun} from the first page.`
            : `New ${noun} will appear here once they are published. Explore the rest of our newsroom in the meantime.`
        }
        href={pagination.total ? newsroomHref(market) : undefined}
        linkLabel={pagination.total ? "Back to the latest" : undefined}
      />
    );

  if (variant === "all") {
    const lead = items.find((item) => item.isFeatured) ?? items[0];
    const rest = items.filter((item) => item !== lead).slice(0, 6);
    const card = boardCard(lead);
    return (
      <>
        <Link href={card.href} className="nrb-hero-card">
          {card.image && (
            <img
              src={card.image}
              alt=""
              fetchPriority="high"
              decoding="async"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            />
          )}
          <div className="nrb-hero-scrim" />
          <div className="nrb-hero-content">
            <span className="nrb-hero-chip">{lead.isFeatured ? "Featured Story" : card.tag}</span>
            <span className="nrb-hero-date">{card.date}</span>
            <h2 className="nrb-hero-title">{lead.title}</h2>
            <p className="nrb-hero-excerpt">{lead.excerpt}</p>
            <span className="nrb-hero-more">{lead.hasVideo ? "Watch Now →" : "Read Full Story →"}</span>
          </div>
        </Link>
        {rest.length > 0 && (
          <div className="nrb-grid">
            {rest.map((item) => (
              <NewsroomCard key={item.category.slug + "/" + item.id} item={boardCard(item)} />
            ))}
          </div>
        )}
      </>
    );
  }

  if (variant === "grid")
    return (
      <div className="nrb-grid">
        {items.map((item) => (
          <NewsroomCard key={item.category.slug + "/" + item.id} item={boardCard(item)} />
        ))}
      </div>
    );

  const pageHref = (page: number) => newsroomHref(market) + (page > 1 ? "?blogPage=" + page : "");
  return (
    <>
      <div className="nvc-blog-stage">
        <div className="nvc-blog-list">
          {items.map(boardCard).map((blog) => (
            <Link
              key={blog.id}
              href={blog.href}
              className="nvc-blog-card"
              style={!blog.image ? { gridTemplateColumns: "1fr" } : undefined}
            >
              {blog.image && (
                <div className="nvc-blog-image">
                  <img
                    src={blog.image}
                    alt={blog.alt}
                    loading="lazy"
                    decoding="async"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
              )}
              <div className="nvc-blog-body">
                <span className="nvc-blog-date">{blog.date}</span>
                <h3 className="nvc-blog-title">{blog.title}</h3>
                {blog.excerpt && <p className="nvc-blog-excerpt">{blog.excerpt}</p>}
                <span className="nvc-blog-more">Read More →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
      {pagination.pages > 1 && (
        <nav aria-label="Newsroom blog pagination" className="nvc-dots" style={{ gap: 16 }}>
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
    </>
  );
}
