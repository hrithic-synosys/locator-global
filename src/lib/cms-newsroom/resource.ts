import "server-only";
import { NewsroomRequestError } from "./client";
import { NewsroomPayloadError } from "./validation";

// Same shape as the Blog resource (src/lib/cms-blog/resource.ts): an
// unavailable CMS stays distinct from an empty list or an authoritative 404.
export type NewsroomResource<T> =
  | { status: "ready"; data: T }
  | { status: "unavailable" };

export async function loadNewsroom<T>(load: () => Promise<T>): Promise<NewsroomResource<T>> {
  try {
    return { status: "ready", data: await load() };
  } catch (error) {
    if (error instanceof NewsroomRequestError || error instanceof NewsroomPayloadError)
      return { status: "unavailable" };
    // Programming errors and Next navigation signals (notFound, redirects)
    // still reach their own boundary.
    throw error;
  }
}
