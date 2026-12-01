import { Suspense } from "react";
import type { CountryCode } from "@/config/countries";
import { listCategoryArticles, listCollection } from "@/lib/cms-newsroom/client";
import { loadNewsroom, type NewsroomResource } from "@/lib/cms-newsroom/resource";
import type { NewsroomCategories, NewsroomList } from "@/lib/cms-newsroom/types";
import { categoryBase, videosBase } from "@/lib/cms-newsroom/urls";
import NewsroomBoard, { type BoardTab } from "./NewsroomBoard";
import NewsroomFeed from "./NewsroomFeed";
import ContentState from "./ContentState";

const BOARD_LIMIT = 6;
/** The All tab: up to 6 grid cards plus the large lead story. */
export const ALL_LIMIT = BOARD_LIMIT + 1;

/** Board copy of the built-in categories; created categories use their name. */
const NOUNS: Record<string, { noun: string; viewAll: string }> = {
  blog: { noun: "articles", viewAll: "View all articles →" },
  "company-news": { noun: "company news", viewAll: "View all company news →" },
  "product-updates": { noun: "product updates", viewAll: "View all product updates →" },
  events: { noun: "events", viewAll: "View all events →" },
  "customer-stories": { noun: "customer stories", viewAll: "View all customer stories →" },
  "media-coverage": { noun: "media coverage", viewAll: "View all media coverage →" },
};

/**
 * Builds the newsroom board from the market's CMS categories (one cached read)
 * and streams every tab's feed separately. A category outage only affects its
 * own tab; a categories outage still leaves All and the social feed.
 */
export default async function NewsroomBoardSection({
  market,
  categories,
  all,
}: {
  market: CountryCode;
  categories: Promise<NewsroomResource<NewsroomCategories>>;
  /** The All collection (ALL_LIMIT items), started by the page in parallel. */
  all: Promise<NewsroomResource<NewsroomList>>;
}) {
  const result = await categories;
  const tabs: BoardTab[] = [];
  if (result.status === "ready") {
    for (const category of result.data.items) {
      if (!category.showInNewsroom || !category.articleCount) continue;
      const copy = NOUNS[category.slug] ?? { noun: "articles", viewAll: `View all ${category.name} →` };
      const feed: Promise<NewsroomResource<NewsroomList | null>> = loadNewsroom(() =>
        listCategoryArticles(market, category.slug, 1, BOARD_LIMIT)
      );
      tabs.push({
        id: "category:" + category.slug,
        label: category.name,
        href: categoryBase(market, category.slug),
        viewAll: copy.viewAll,
        content: (
          <Suspense fallback={<ContentState state="loading" title={`Loading ${category.name}`} />}>
            <NewsroomFeed resource={feed} market={market} variant="grid" noun={copy.noun} name={category.name} />
          </Suspense>
        ),
      });
    }
    if (result.data.collections.videos > 0) {
      const videos = loadNewsroom(() => listCollection(market, "videos", 1, BOARD_LIMIT));
      tabs.push({
        id: "collection:videos",
        label: "Videos",
        href: videosBase(market),
        viewAll: "View all videos →",
        content: (
          <Suspense fallback={<ContentState state="loading" title="Loading videos" />}>
            <NewsroomFeed resource={videos} market={market} variant="grid" noun="videos" name="Videos" />
          </Suspense>
        ),
      });
    }
  }
  return (
    <NewsroomBoard
      key={`board:${market}`}
      tabs={tabs}
      allPanel={
        <Suspense fallback={<ContentState state="loading" title="Loading the latest stories" />}>
          <NewsroomFeed resource={all} market={market} variant="all" noun="stories" name="Latest stories" />
        </Suspense>
      }
    />
  );
}
