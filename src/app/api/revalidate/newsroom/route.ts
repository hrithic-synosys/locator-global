import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { isCountryCode } from "@/config/countries";
import { newsroomCacheTag } from "@/lib/cms-newsroom/cache-policy";

// CMS cache notification for the whole newsroom (every category, the All and
// Videos collections, related lists and the sitemap) of one market.
// Payload: { market, scope: "article" | "category" | "market", category?,
// previousCategory?, slug?, previousSlug?, video? }. Any accepted notification
// expires the market's newsroom tag immediately (see cms-newsroom/cache-policy).
// The CMS verifies the acknowledgement: success, invalidated "newsroom" and the
// echoed market, scope, category and slug (absent fields stay absent).
export const runtime = "nodejs";
const MAX_BODY_BYTES = 4096;
const FIELDS = ["market", "scope", "category", "previousCategory", "slug", "previousSlug", "video"];
const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const slug = (value: unknown) =>
  typeof value === "string" && value.length <= 240 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const optionalSlug = (value: unknown) => value === undefined || slug(value);

function validPayload(data: Record<string, unknown>): boolean {
  if (Object.keys(data).some((key) => !FIELDS.includes(key))) return false;
  if (typeof data.market !== "string" || !isCountryCode(data.market)) return false;
  if (data.video !== undefined && data.video !== true) return false;
  switch (data.scope) {
    case "article":
      return slug(data.category) && slug(data.slug) && optionalSlug(data.previousCategory) && optionalSlug(data.previousSlug);
    case "category":
      return (
        slug(data.category) &&
        optionalSlug(data.previousCategory) &&
        data.slug === undefined &&
        data.previousSlug === undefined &&
        data.video === undefined
      );
    case "market":
      return Object.keys(data).every((key) => key === "market" || key === "scope");
    default:
      return false;
  }
}

export async function POST(request: Request) {
  const secret = process.env.CMS_NEWSROOM_REVALIDATION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32)
    return reply(503, { success: false, error: "not_configured" });
  const auth = request.headers.get("authorization") || "";
  const supplied = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const digest = (value: string) => createHash("sha256").update(value).digest();
  if (!supplied || !timingSafeEqual(digest(secret), digest(supplied)))
    return reply(401, { success: false, error: "unauthorized" });
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return reply(415, { success: false, error: "json_required" });
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES)
    return reply(413, { success: false, error: "payload_too_large" });
  let payload: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply(400, { success: false, error: "invalid_json" });
    const chunks: Uint8Array[] = [];
    let bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        await reader.cancel();
        return reply(413, { success: false, error: "payload_too_large" });
      }
      chunks.push(value);
    }
    payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return reply(400, { success: false, error: "invalid_json" });
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload))
    return reply(400, { success: false, error: "invalid_payload" });
  const data = payload as Record<string, unknown>;
  if (!validPayload(data)) return reply(400, { success: false, error: "invalid_payload" });
  const market = data.market as Parameters<typeof newsroomCacheTag>[0];
  try {
    // Immediate expiry, not stale-while-revalidate: the next visitor must not
    // get an archived, moved or unpublished article from this market's cache.
    revalidateTag(newsroomCacheTag(market), { expire: 0 });
    return reply(200, {
      success: true,
      invalidated: "newsroom",
      market,
      scope: data.scope,
      ...(data.category ? { category: data.category } : {}),
      ...(data.previousCategory ? { previousCategory: data.previousCategory } : {}),
      ...(data.slug ? { slug: data.slug } : {}),
      ...(data.previousSlug ? { previousSlug: data.previousSlug } : {}),
    });
  } catch {
    return reply(500, { success: false, error: "revalidation_failed" });
  }
}
