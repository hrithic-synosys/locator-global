/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node test harness. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { loader, base } = require("./helpers/cms-test-loader.cjs");

// Isolated, invented newsroom content (CMS content version 3).
const markets = ["global", "sa", "qa", "kw", "om"];
const secret = "n".repeat(40);
const image = { src: "/uploads/images/cover.webp", alt: "Fixture cover", width: 1600, height: 900 };
const modes = (overrides = {}) => ({
  core: { body: "required", author: "optional", cover: "optional", ...(overrides.core || {}) },
  groups: {
    mainVideo: "off",
    externalSource: "off",
    releaseNotes: "off",
    customerProfile: "off",
    eventDetails: "off",
    documents: "off",
    ...(overrides.groups || {}),
  },
});
const category = (slug = "events", extra = {}) => ({
  id: "cat-" + slug,
  name: slug === "blog" ? "Blog" : "Events",
  slug,
  description: "Fixture category",
  seoTitle: null,
  seoDescription: null,
  heroImage: null,
  sortOrder: 5,
  showInNewsroom: true,
  fields: modes(slug === "events" ? { groups: { eventDetails: "required", mainVideo: "optional" } } : {}),
  ...extra,
});
const youtube = { source: "url", url: "https://www.youtube.com/watch?v=abcdefghijk", provider: "youtube", youtubeId: "abcdefghijk", durationSeconds: 95 };
const event = {
  timezone: "Asia/Dubai",
  startDate: "2026-12-08",
  endDate: "2026-12-12",
  startTime: "10:00",
  endTime: "18:00",
  startsAt: "2026-12-08T06:00:00.000Z",
  endsAt: "2026-12-12T14:00:00.000Z",
  attendance: "hybrid",
  venue: { name: "Fixture Hall", hall: "S15", stand: "B20", city: "Dubai", country: "UAE", mapUrl: "https://maps.example.test/x" },
  onlineUrl: "https://live.example.test/stream",
  registrationUrl: "https://register.example.test/",
  sessions: [{ title: "Opening keynote", startDate: "2026-12-08", startTime: "10:00", endTime: "11:00", venue: { name: "Main stage" } }],
};
function card(market = "global", slug = "story", cat = "events", extra = {}) {
  return {
    id: "id-" + cat + "-" + slug,
    slug,
    market,
    title: market + " " + cat + " " + slug,
    excerpt: "Fixture excerpt",
    category: { id: "cat-" + cat, name: cat === "blog" ? "Blog" : "Events", slug: cat },
    tags: [{ id: "t1", name: "Fleet", slug: "fleet" }, "bare-object-id"],
    publishedAt: "2025-01-10T10:00:00.000Z",
    readingMinutes: 3,
    cover: image,
    isFeatured: false,
    hasVideo: true,
    mainVideo: youtube,
    externalSource: null,
    customerProfile: null,
    eventDetails: cat === "events" ? event : null,
    releaseNotes: null,
    ...extra,
  };
}
const content = [
  { type: "heading", level: 2, html: "Overview" },
  { type: "p", html: "Body with <b>bold</b> and <a href=\"/contact\">Contact</a>." },
  { type: "eventDetails" },
  { type: "video", video: { source: "upload", url: "/uploads/videos/clip.mp4", provider: "file", mimeType: "video/mp4", poster: image }, caption: "Clip caption" },
  { type: "carousel", images: [image, { ...image, src: "/uploads/images/two.webp", caption: "Second slide" }], autoplay: true, aspect: "16:9" },
  { type: "linkCard", url: "https://press.example.test/article", title: "Press article", description: "A link card", source: "Example Press", image: null },
  { type: "document", document: { src: "/uploads/documents/brochure.pdf", title: "Brochure", fileName: "brochure.pdf", mimeType: "application/pdf", size: 204800 } },
  { type: "mainVideo" },
];
function detail(market = "global", slug = "story", cat = "events", extra = {}) {
  return {
    ...card(market, slug, cat),
    updatedAt: "2025-02-01T10:00:00.000Z",
    contentVersion: 3,
    author: null,
    summary: { heading: null, text: "Fixture summary", icon: "pin" },
    seo: { title: "SEO title", description: "SEO description", keywords: ["fixture"] },
    content: structuredClone(content),
    releaseNotes: { version: "4.2", releaseDate: "2025-01-09T00:00:00.000Z", products: ["Web dashboard"], changes: [{ type: "feature", text: "New map layers" }, { type: "fix", text: "Fixed export" }] },
    customerProfile: { company: "Fixture Logistics", industry: "Logistics", country: "UAE", website: "https://fixture.example.test", quote: { text: "Great results", person: "Sam", role: "COO" }, metrics: [{ value: "30%", label: "Less idling" }] },
    externalSource: { publication: "Example Times", url: "https://times.example.test/a", logo: null, publishedAt: "2025-01-08T00:00:00.000Z" },
    documents: [{ src: "/uploads/documents/spec.pdf", title: "Spec sheet", fileName: "spec.pdf", mimeType: "application/pdf", size: 3 * 1024 * 1024 }],
    ...extra,
  };
}
const list = (items, page = 1, limit = 12, total = items.length) => ({
  success: true,
  items,
  pagination: { page, limit, total, pages: Math.ceil(total / limit) },
});
const data = loader().load("src/lib/cms-newsroom/validation.ts");
// Values from the module sandbox come from another realm; compare as plain data.
const same = (actual, expected, message) =>
  assert.deepEqual(actual === undefined ? undefined : JSON.parse(JSON.stringify(actual)), expected, message);

test("payloads are limited to the exact market and category, published content and safe links", () => {
  for (const market of markets) {
    const parsed = data.parseDetail({ success: true, article: detail(market) }, base, market, "events");
    assert.equal(parsed.market, market);
    assert.equal(parsed.cover.src, "https://cms.example.test/uploads/images/cover.webp");
    assert.equal(parsed.content.find((b) => b.type === "video").video.url, "https://cms.example.test/uploads/videos/clip.mp4");
    assert.equal(parsed.documents[0].src, "https://cms.example.test/uploads/documents/spec.pdf");
    same(parsed.tags, [{ id: "t1", name: "Fleet", slug: "fleet" }]);
    assert.equal(parsed.eventDetails.timeTba, false);
    for (const patch of [
      { market: market === "qa" ? "global" : "qa" },
      { market: "ae" },
      { category: { id: "x", name: "Blog", slug: "blog" } },
      { publishedAt: "2999-01-01T00:00:00.000Z" },
      { contentVersion: 1 },
      { hasVideo: false },
      { content: [{ type: "unknown" }] },
      { content: [{ type: "linkCard", url: "javascript:alert(1)", title: "x", image: null }] },
      { content: [{ type: "linkCard", url: "http://insecure.example.test", title: "x", image: null }] },
      { content: [{ type: "video", video: { ...youtube, youtubeId: "bad id!" } }] },
      { content: [{ type: "video", video: { source: "upload", url: "/elsewhere/clip.mp4", provider: "file" } }] },
      { content: [{ type: "document", document: { src: "/uploads/images/x.pdf", title: "x", fileName: "x.pdf", mimeType: "application/pdf", size: 1 } }] },
      { content: [{ type: "overlay", align: "left", image, blocks: [{ type: "video", video: youtube }] }] },
      { eventDetails: { ...event, attendance: "somewhere" } },
      { eventDetails: { ...event, timezone: "Mars/Olympus" } },
      { eventDetails: { ...event, registrationUrl: "javascript:alert(1)" } },
      { externalSource: { publication: "x", url: "ftp://x.test" } },
      { seo: { title: "t", description: "d", keywords: [], canonicalUrl: "javascript:x" } },
    ])
      assert.throws(
        () => data.parseDetail({ success: true, article: { ...detail(market), ...patch } }, base, market, "events"),
        /invalid or out-of-scope/,
        JSON.stringify(patch)
      );
  }
  // Lists: scope per item, backend pagination, unique items.
  const l = data.parseCategoryList({ ...list([card("qa")]), category: category() }, base, "qa", "events");
  assert.equal(l.items.length, 1);
  assert.equal(l.category.slug, "events");
  assert.throws(() => data.parseCategoryList({ ...list([card("qa")]), category: category("blog") }, base, "qa", "events"));
  assert.throws(() => data.parseCategoryList({ ...list([card("qa", "a", "blog", { hasVideo: false, mainVideo: null })]), category: category() }, base, "qa", "events"));
  assert.throws(() => data.parseCategoryList({ ...list([card("qa"), card("qa")]), category: category() }, base, "qa", "events"));
  assert.throws(() => data.parseCategoryList({ ...list([card("qa")], 1, 12, 40), pagination: { page: 1, limit: 12, total: 40, pages: 3 }, category: category() }, base, "qa", "events"));
  // Collections mix categories; Videos only carries articles with a main video.
  const mixed = data.parseCollectionList({ ...list([card("om"), card("om", "b", "blog", { hasVideo: false, mainVideo: null })]), collection: "all" }, base, "om", "all");
  assert.equal(mixed.items.length, 2);
  assert.throws(() => data.parseCollectionList({ ...list([card("om", "b", "blog", { hasVideo: false, mainVideo: null })]), collection: "videos" }, base, "om", "videos"));
  assert.throws(() => data.parseCollectionList({ ...list([]), collection: "all" }, base, "om", "videos"));
  // Categories: counts and collections are required.
  const cats = data.parseCategories(
    { success: true, items: [{ ...category(), articleCount: 2 }], collections: [{ slug: "all", articleCount: 2 }, { slug: "videos", articleCount: 1 }] },
    base
  );
  same(cats.collections, { all: 2, videos: 1 });
  assert.equal(cats.items[0].fields.groups.eventDetails, "required");
  assert.throws(() => data.parseCategories({ success: true, items: [category()], collections: [{ slug: "all", articleCount: 0 }, { slug: "videos", articleCount: 0 }] }, base));
  assert.throws(() => data.parseCategories({ success: true, items: [{ ...category(), articleCount: 1, fields: modes({ groups: { documents: "maybe" } }) }], collections: [{ slug: "all", articleCount: 0 }, { slug: "videos", articleCount: 0 }] }, base));
  // Sitemap slugs carry their category; resolve gives the current location.
  same(data.parseSlugs({ success: true, items: [{ slug: "a", category: "events", market: "kw", updatedAt: "2025-01-01" }] }, "kw")[0].category, "events");
  assert.throws(() => data.parseSlugs({ success: true, items: [{ slug: "a", category: "events", market: "ae", updatedAt: "2025-01-01" }] }, "kw"));
  same(data.parseLocation({ success: true, category: "company-news", article: "moved" }), { category: "company-news", article: "moved" });
});

function routed(handler) {
  const definitions = [];
  const store = new Map();
  const l = loader({
    env: { CMS_NEWSROOM_REVALIDATION_SECRET: secret },
    fetchImpl: handler,
    cacheImpl: (fn, keys, options) => {
      definitions.push({ keys, options });
      const key = JSON.stringify(keys);
      return async () => {
        if (store.has(key)) return store.get(key);
        const value = await fn();
        store.set(key, value);
        return value;
      };
    },
    revalidateTag: (tag, profile) => {
      definitions.push({ revalidated: tag, profile });
      for (const key of [...store.keys()]) if (JSON.parse(key)[1].includes(`"${tag.split(":")[1]}"`)) store.delete(key);
    },
  });
  return { l, definitions, api: l.load("src/lib/cms-newsroom/client.ts") };
}
function cmsFixture() {
  const reads = [];
  return {
    reads,
    handler: async (input) => {
      const u = new URL(input);
      const parts = u.pathname.split("/"); // ["", "api", "v1", "sites", market, ...]
      const market = parts[4],
        rest = parts.slice(5).join("/");
      reads.push(market + ":" + rest);
      if (rest === "categories")
        return Response.json({ success: true, items: [{ ...category(), articleCount: 1 }], collections: [{ slug: "all", articleCount: 1 }, { slug: "videos", articleCount: 1 }] });
      if (rest === "categories/missing" || rest.startsWith("categories/missing/") || rest === "categories/events/articles/gone")
        return Response.json({ success: false }, { status: 404 });
      if (rest === "categories/events") return Response.json({ success: true, category: category() });
      if (rest === "categories/events/articles")
        return Response.json({ ...list([card(market)], Number(u.searchParams.get("page")), Number(u.searchParams.get("limit")), 1), category: category() });
      if (rest === "categories/events/articles/story") return Response.json({ success: true, article: detail(market) });
      if (rest === "categories/events/articles/story/related")
        return Response.json({ success: true, items: [card(market, "other", "blog", { hasVideo: false, mainVideo: null })] });
      if (rest.startsWith("collections/"))
        return Response.json({ ...list([card(market)], Number(u.searchParams.get("page")), Number(u.searchParams.get("limit")), 1), collection: parts[6] });
      if (rest === "newsroom/slugs") return Response.json({ success: true, items: [{ slug: "story", category: "events", market, updatedAt: "2025-01-01" }] });
      if (rest === "newsroom/resolve")
        return u.searchParams.get("article") === "gone"
          ? Response.json({ success: false }, { status: 404 })
          : Response.json({ success: true, category: "events", article: u.searchParams.get("article") || undefined });
      return Response.json({ success: false }, { status: 500 });
    },
  };
}

test("every read uses /api/v1/sites/{market}, no-store transport and its own market", async () => {
  const f = cmsFixture();
  const { l, api } = routed(f.handler);
  for (const m of markets) {
    assert.equal((await api.getCategories(m)).items.length, 1);
    assert.equal((await api.getCategory(m, "events")).slug, "events");
    assert.equal((await api.listCategoryArticles(m, "events", 1, 6, "", "", undefined, "upcoming")).items[0].market, m);
    assert.equal((await api.getArticle(m, "events", "story")).market, m);
    assert.equal((await api.getRelatedArticles(m, "events", "story")).length, 1);
    assert.equal((await api.listCollection(m, "videos", 1, 6)).items.length, 1);
    assert.equal((await api.getNewsroomSlugs(m)).length, 1);
    same(await api.resolveLocation(m, "blog", "story"), { category: "events", article: "story" });
  }
  for (const [u, opts] of l.requests) {
    assert.match(u.pathname, /^\/api\/v1\/sites\/(global|sa|qa|kw|om)\/(categories|collections|newsroom)/);
    assert.equal(opts.credentials, "omit");
    assert.equal(opts.redirect, "error");
    assert.equal(opts.cache, "no-store");
    assert.equal(opts.headers["Cache-Control"], "no-cache, no-store, max-age=0");
    assert.ok(u.searchParams.get("_locator_fresh"));
  }
  const when = l.requests.find(([u]) => u.searchParams.get("when"));
  assert.equal(when[0].searchParams.get("when"), "upcoming");
  // Bad markets, slugs and filters never reach the CMS.
  const before = l.requests.length;
  for (const invalid of ["ae", "bh", "all", undefined]) await assert.rejects(api.getCategories(invalid));
  await assert.rejects(api.getArticle("qa", "events", ".."));
  await assert.rejects(api.getArticle("qa", "Events", "story"));
  await assert.rejects(api.listCategoryArticles("qa", "events", 1, 51));
  await assert.rejects(api.listCategoryArticles("qa", "events", 1, 6, "", "Bad Tag"));
  await assert.rejects(api.listCategoryArticles("qa", "events", 1, 6, "", "", undefined, "soon"));
  await assert.rejects(api.listCollection("qa", "drafts"));
  assert.equal(l.requests.length, before);
});

test("404s are null and never cached; outages and invalid payloads are unavailable, not empty", async () => {
  const f = cmsFixture();
  const { l, api, definitions } = routed(f.handler);
  const { loadNewsroom } = l.load("src/lib/cms-newsroom/resource.ts");
  assert.equal(await api.getCategory("qa", "missing"), null);
  assert.equal(await api.getCategory("qa", "missing"), null);
  assert.equal(f.reads.filter((r) => r === "qa:categories/missing").length, 2);
  assert.equal(await api.listCategoryArticles("qa", "missing"), null);
  assert.equal(await api.getArticle("qa", "events", "gone"), null);
  assert.equal(await api.resolveLocation("qa", "events", "gone"), null);
  same(await loadNewsroom(() => api.getArticle("qa", "events", "gone")), { status: "ready", data: null });
  // Cached entries: one namespace, one tag per market, 60 seconds.
  const defs = definitions.filter((d) => d.keys);
  assert.ok(defs.length > 0);
  assert.ok(defs.every((d) => d.keys[0] === "cms-newsroom-v1" && d.options.revalidate === 60 && d.options.tags.length === 1 && d.options.tags[0] === "cms-newsroom:qa"));
  for (const fetchImpl of [
    async () => {
      throw Error("offline");
    },
    async () => new Response("down", { status: 503 }),
    async () => new Response("<html>", { status: 200 }),
    async () => Response.json({ success: true, items: [{ ...category(), articleCount: 1, slug: "Not A Slug" }], collections: [] }),
  ]) {
    const r = routed(fetchImpl);
    const resource = r.l.load("src/lib/cms-newsroom/resource.ts");
    same(await resource.loadNewsroom(() => r.api.getCategories("qa")), { status: "unavailable" });
  }
  await assert.rejects(loadNewsroom(() => Promise.reject(Error("programming error"))), /programming error/);
});

test("reads are cached per market and endpoint; the newsroom webhook expires only its market", async () => {
  const f = cmsFixture();
  const { l, api, definitions } = routed(f.handler);
  const warm = async () => {
    for (const m of ["global", "qa"]) {
      await api.getCategories(m);
      await api.listCategoryArticles(m, "events");
      await api.getArticle(m, "events", "story");
    }
  };
  await warm();
  await warm();
  assert.equal(f.reads.length, 6);
  const post = l.load("src/app/api/revalidate/newsroom/route.ts").POST;
  const notify = (body, auth = secret, type = "application/json") =>
    post(new Request("http://localhost/api/revalidate/newsroom", { method: "POST", headers: { "Content-Type": type, Authorization: "Bearer " + auth }, body: typeof body === "string" ? body : JSON.stringify(body) }));
  const res = await notify({ market: "qa", scope: "article", category: "events", previousCategory: "blog", slug: "story", previousSlug: "old", video: true });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  same(await res.json(), { success: true, invalidated: "newsroom", market: "qa", scope: "article", category: "events", previousCategory: "blog", slug: "story", previousSlug: "old" });
  same(definitions.filter((d) => d.revalidated).map((d) => [d.revalidated, d.profile]), [["cms-newsroom:qa", { expire: 0 }]]);
  await warm();
  same(f.reads.slice(6), ["qa:categories", "qa:categories/events/articles", "qa:categories/events/articles/story"]);
  // Category and market scopes acknowledge without a slug.
  same(await (await notify({ market: "om", scope: "category", category: "events" })).json(), { success: true, invalidated: "newsroom", market: "om", scope: "category", category: "events" });
  same(await (await notify({ market: "global", scope: "market" })).json(), { success: true, invalidated: "newsroom", market: "global", scope: "market" });
});

test("the newsroom webhook validates configuration, auth, type, size and every scope", async () => {
  const unconfigured = loader().load("src/app/api/revalidate/newsroom/route.ts").POST;
  const req = (body, headers = {}) =>
    new Request("http://localhost/api/revalidate/newsroom", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + secret, ...headers }, body });
  assert.equal((await unconfigured(req(JSON.stringify({ market: "qa", scope: "market" })))).status, 503);
  let invalidations = 0;
  const post = loader({ env: { CMS_NEWSROOM_REVALIDATION_SECRET: secret }, revalidateTag: () => invalidations++ }).load("src/app/api/revalidate/newsroom/route.ts").POST;
  assert.equal((await post(req("{}", { Authorization: "Bearer wrong-secret-wrong-secret-wrong-secret" }))).status, 401);
  assert.equal((await post(req("{}", { "Content-Type": "text/plain" }))).status, 415);
  assert.equal((await post(req("broken"))).status, 400);
  assert.equal((await post(req("x".repeat(5000)))).status, 413);
  for (const body of [
    null,
    [],
    {},
    { market: "ae", scope: "market" },
    { market: "qa" },
    { market: "qa", scope: "everything" },
    { market: "qa", scope: "article", category: "events" },
    { market: "qa", scope: "article", slug: "story" },
    { market: "qa", scope: "article", category: "events", slug: "../x" },
    { market: "qa", scope: "article", category: "events", slug: "story", video: false },
    { market: "qa", scope: "article", category: "events", slug: "story", path: "/x" },
    { market: "qa", scope: "category" },
    { market: "qa", scope: "category", category: "events", slug: "story" },
    { market: "qa", scope: "market", category: "events" },
  ])
    assert.equal((await post(req(JSON.stringify(body)))).status, 400, JSON.stringify(body));
  assert.equal(invalidations, 0);
  assert.equal((await post(req(JSON.stringify({ market: "kw", scope: "article", category: "events", slug: "story" })))).status, 200);
  assert.equal(invalidations, 1);
  const failing = loader({ env: { CMS_NEWSROOM_REVALIDATION_SECRET: secret }, revalidateTag: () => { throw Error("private diagnostics"); } }).load("src/app/api/revalidate/newsroom/route.ts").POST;
  const failed = await failing(req(JSON.stringify({ market: "kw", scope: "market" })));
  assert.equal(failed.status, 500);
  assert.ok(!(await failed.text()).includes("private diagnostics"));
});

test("URLs, filters, country switching and card labels follow the article's category", () => {
  const l = loader();
  const u = l.load("src/lib/cms-newsroom/urls.ts");
  const paths = l.load("src/lib/country/paths.ts");
  const cards = l.load("src/lib/cms-newsroom/cards.ts");
  assert.equal(u.articleHref("global", "events", "gitex"), "/about/newsroom/events/gitex");
  assert.equal(u.articleHref("qa", "events", "gitex"), "/qa/about/newsroom/events/gitex");
  assert.equal(u.videosBase("om"), "/om/about/newsroom/videos");
  same(u.readNewsroomFilters({ when: "past", page: "2" }, true), { page: 2, q: "", tag: "", when: "past" });
  same(u.readNewsroomFilters({ when: "past" }, false), { page: 1, q: "", tag: "" });
  assert.equal(u.listingPageHref("/qa/about/newsroom/events", { page: 2, q: "", tag: "fleet", when: "upcoming" }, 3), "/qa/about/newsroom/events?page=3&tag=fleet&when=upcoming");
  assert.equal(paths.switchCountryPath("/qa/about/newsroom/events/gitex", "kw"), "/kw/about/newsroom/events");
  assert.equal(paths.switchCountryPath("/qa/about/newsroom/customer-stories?page=2", "global"), "/about/newsroom/customer-stories");
  assert.equal(cards.eventDateLabel({ startDate: "2026-12-08" }), "8 Dec 2026");
  assert.equal(cards.eventDateLabel({ startDate: "2026-12-08", endDate: "2026-12-12" }), "8 – 12 Dec 2026");
  assert.equal(cards.eventDateLabel({ startDate: "2026-11-28", endDate: "2026-12-02" }), "28 Nov – 2 Dec 2026");
  assert.equal(cards.eventDateLabel({ startDate: "2026-12-30", endDate: "2027-01-02" }), "30 Dec 2026 – 2 Jan 2027");
  assert.equal(cards.durationLabel(95), "1:35");
  assert.equal(cards.durationLabel(3725), "1:02:05");
  const parsed = data.parseCategoryList({ ...list([card("qa")]), category: category() }, base, "qa", "events").items[0];
  const board = cards.boardCard(parsed);
  assert.equal(board.href, "/qa/about/newsroom/events/story");
  assert.equal(board.date, "8 – 12 Dec 2026");
  assert.equal(board.category, "events");
  assert.equal(board.video, true);
  assert.equal(board.duration, "1:35");
  const poster = cards.boardCard({ ...parsed, cover: null });
  assert.equal(poster.image, "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg");
  const teaser = cards.teaserCmsCard(parsed);
  same([teaser.format, teaser.category.slug, teaser.banner.src], ["article", "blog", "https://cms.example.test/uploads/images/cover.webp"]);
});

test("the article renderer shows every v3 block and field group in place, without loading players up front", () => {
  const r = loader().load("src/components/about/newsroom/blog/BlogArticle.tsx");
  const p = data.parseDetail({ success: true, article: detail("qa") }, base, "qa", "events");
  const html = renderToStaticMarkup(
    React.createElement(r.default, {
      market: "qa",
      title: p.title,
      excerpt: p.excerpt,
      coverImage: p.cover,
      content: p.content,
      format: "Events",
      author: null,
      summary: p.summary,
      categoryName: "Events",
      publishedAt: p.publishedAt,
      url: "https://locatorglobal.com/qa/about/newsroom/events/story",
      crumb: { label: "Events", href: "/qa/about/newsroom/events" },
      groups: { mainVideo: p.mainVideo, eventDetails: p.eventDetails, externalSource: p.externalSource, customerProfile: p.customerProfile, releaseNotes: p.releaseNotes, documents: p.documents, eventUpcoming: true },
      tags: p.tags.map((t) => ({ name: t.name, href: "/qa/about/newsroom/events?tag=" + t.slug })),
      relatedArticles: [{ id: "r1", slug: "other", title: "Related item", publishedAt: p.publishedAt, category: { name: "Blog" }, banner: null, href: "/qa/about/newsroom/blog/other" }],
    })
  );
  for (const text of [
    'href="/qa/about/newsroom/events"',
    "Event details",
    "8 – 12 Dec 2026",
    "Hall S15, Stand B20",
    "Register ↗",
    "Opening keynote",
    "Clip caption",
    'preload="none"',
    "https://cms.example.test/uploads/videos/clip.mp4",
    "Play video: qa events story",
    "1:35",
    "Second slide",
    "Example Press ↗",
    "Brochure",
    "200 KB",
    "Spec sheet",
    "3.0 MB",
    "New features",
    "Fixed export",
    "Fixture Logistics",
    "30%",
    "Read on Example Times ↗",
    "#Fleet",
    'href="/qa/about/newsroom/blog/other"',
    'href="/qa/contact"',
  ])
    assert.ok(html.includes(text), text);
  // Placement blocks show their group once: no second event card or main video.
  assert.equal((html.match(/aria-label="Event details"/g) || []).length, 1);
  assert.equal((html.match(/Play video:/g) || []).length, 1);
  // Third-party players load only after a click.
  assert.ok(!html.includes("<iframe"));
  // Past events never offer registration.
  const past = renderToStaticMarkup(
    React.createElement(r.default, {
      market: "qa", title: "t", excerpt: "e", coverImage: null, content: [], format: "Events", url: "https://locatorglobal.com/qa/x",
      groups: { eventDetails: p.eventDetails, eventUpcoming: false },
    })
  );
  assert.ok(past.includes("Past event"));
  assert.ok(!past.includes("Register"));
});

test("article SEO uses the category URL, rejects foreign canonicals and describes events", () => {
  const seo = loader({ env: { SITE_ENV: "production" } }).load("src/lib/cms-newsroom/seo.ts");
  const p = data.parseDetail({ success: true, article: detail("sa") }, base, "sa", "events");
  const metadata = seo.newsroomArticleMetadata(p);
  assert.equal(metadata.alternates.canonical, "https://locatorglobal.com/sa/about/newsroom/events/story");
  assert.equal(metadata.alternates.languages, undefined);
  assert.equal(metadata.robots.index, false);
  const json = seo.newsroomArticleJsonLd(p);
  const types = json["@graph"].map((n) => n["@type"]);
  same(types, ["NewsArticle", "Event", "BreadcrumbList"]);
  const ev = json["@graph"][1];
  assert.equal(ev.startDate, "2026-12-08T06:00:00.000Z");
  assert.equal(ev.eventAttendanceMode, "https://schema.org/MixedEventAttendanceMode");
  assert.ok(JSON.stringify(json).includes("/sa/about/newsroom/events"));
  assert.throws(() => seo.newsroomCanonical({ ...p, seo: { ...p.seo, canonicalUrl: "https://locator.ae/about/newsroom/events/story" } }));
  const blog = data.parseDetail({ success: true, article: detail("sa", "post", "blog", { eventDetails: null }) }, base, "sa", "blog");
  assert.equal(seo.newsroomArticleJsonLd(blog)["@graph"][0]["@type"], "BlogPosting");
});

test("listings and hub feeds render the CMS page they are given, with distinct empty and outage states", async () => {
  const l = loader();
  const Listing = l.load("src/components/about/newsroom/category/NewsroomListing.tsx").default;
  const Feed = l.load("src/components/about/newsroom/NewsroomFeed.tsx").default;
  const items = data.parseCategoryList(
    { ...list([card("qa"), card("qa", "second"), card("qa", "third", "events", { cover: null, hasVideo: false, mainVideo: null })], 2, 3, 9), category: category() },
    base,
    "qa",
    "events"
  ).items;
  const copy = { title: "Events", description: "Fixture category", noun: "events", lead: "View Event →" };
  const html = renderToStaticMarkup(
    React.createElement(Listing, {
      market: "qa",
      posts: items,
      pagination: { page: 2, limit: 3, total: 9, pages: 3 },
      filters: { page: 2, q: "", tag: "fleet", when: "upcoming" },
      base: "/qa/about/newsroom/events",
      copy,
      eventTabs: true,
    })
  );
  for (const text of [
    "<h1 class=\"nl-h1\">Events</h1>",
    'href="/qa/about/newsroom/events/second"',
    'href="/qa/about/newsroom/events?page=3&amp;tag=fleet&amp;when=upcoming"',
    'href="/qa/about/newsroom/events?tag=fleet&amp;when=upcoming" aria-current="page">Upcoming',
    'href="/qa/about/newsroom/events?tag=fleet&amp;when=past"',
    "Tag: #fleet",
    "8 – 12 Dec 2026",
    "nl-play",
  ])
    assert.ok(html.includes(text), text);
  const empty = renderToStaticMarkup(
    React.createElement(Listing, { market: "om", posts: [], pagination: { page: 1, limit: 12, total: 0, pages: 0 }, filters: { page: 1, q: "", tag: "" }, base: "/om/about/newsroom/events", copy })
  );
  assert.ok(empty.includes("No events yet"));
  assert.ok(!empty.includes('data-content-state="unavailable"'));
  const ready = { status: "ready", data: { items, pagination: { page: 1, limit: 7, total: 3, pages: 1 } } };
  const all = renderToStaticMarkup(await Feed({ resource: Promise.resolve(ready), market: "qa", variant: "all" }));
  assert.ok(all.includes("nrb-hero-card"));
  assert.equal((all.match(/class="nrb-card nrb-card--md"/g) || []).length, 2);
  const down = renderToStaticMarkup(await Feed({ resource: Promise.resolve({ status: "unavailable" }), market: "qa", variant: "grid", noun: "events", name: "Events" }));
  assert.ok(down.includes('data-content-state="unavailable"'));
  assert.ok(down.includes("Events temporarily unavailable"));
  const hidden = renderToStaticMarkup(await Feed({ resource: Promise.resolve({ status: "ready", data: null }), market: "qa", variant: "grid", noun: "events" }));
  assert.ok(hidden.includes("No events yet"));
});
