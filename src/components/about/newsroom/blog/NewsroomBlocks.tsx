"use client";

/* eslint-disable @next/next/no-img-element -- Validated CMS media keeps its own host, as in the CMS preview. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { dateLabel } from "@/lib/cms-blog/urls";
import { durationLabel, eventDateLabel, eventTimeLabel, videoPoster } from "@/lib/cms-newsroom/cards";
import type {
  CarouselAspect,
  CustomerProfile,
  DocumentData,
  EventDetails,
  EventVenue,
  ExternalSource,
  ImageData,
  ReleaseNotes,
  VideoData,
} from "@/lib/cms-newsroom/types";

/** Structured field groups of a newsroom article (see the CMS category settings). */
export type ArticleGroups = {
  mainVideo?: VideoData | null;
  eventDetails?: EventDetails | null;
  externalSource?: ExternalSource | null;
  customerProfile?: CustomerProfile | null;
  releaseNotes?: ReleaseNotes | null;
  documents?: DocumentData[];
  /** Decided when the page is rendered (detail pages render per request). */
  eventUpcoming?: boolean;
};

const EASE = "cubic-bezier(.22,.61,.36,1)";

/** One stylesheet for every newsroom block; React dedupes it by href. */
export function NewsroomBlocksStyle() {
  return (
    <style href="cms-newsroom-blocks-v1" precedence="medium">{`
      .nb-video{position:relative;margin:0 0 clamp(24px,3vw,36px)}
      .nb-video-frame{position:relative;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#0b2a55}
      .nb-video-frame iframe,.nb-video-frame video{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}
      .nb-video-facade{all:unset;box-sizing:border-box;position:absolute;inset:0;display:grid;place-items:center;cursor:pointer}
      .nb-video-facade img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
      .nb-video-facade::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,22,50,.55),rgba(8,22,50,.1))}
      .nb-play{position:relative;z-index:1;width:68px;height:68px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.94);color:#0b1220;box-shadow:0 10px 26px rgba(0,0,0,.35);transition:transform .2s ${EASE}}
      .nb-video-facade:hover .nb-play{transform:scale(1.07)}
      .nb-video-facade:focus-visible{outline:3px solid #6a9cff;outline-offset:3px;border-radius:12px}
      .nb-dur{position:absolute;right:12px;bottom:12px;z-index:1;font-size:12px;font-weight:700;color:#fff;background:rgba(0,0,0,.72);padding:3px 8px;border-radius:5px}
      .nb-caption{margin-top:8px;font-size:12px;color:#8a93a4}
      .nb-video-link{margin:0 0 clamp(24px,3vw,36px)}
      .nb-btn{display:inline-flex;align-items:center;gap:6px;text-decoration:none;font-size:13.5px;font-weight:700;padding:12px 22px;border-radius:10px;background:#1360ee;color:#fff;transition:background .18s ${EASE}}
      .nb-btn:hover{background:#0f4fc4}.nb-btn--ghost{background:#e7effd;color:#1360ee}.nb-btn--ghost:hover{background:#d6e5fd}
      .nb-btn:focus-visible,.nb-link-card:focus-visible,.nb-doc:focus-visible,.nb-car-nav:focus-visible,.nb-car-dot:focus-visible{outline:2px solid #1360ee;outline-offset:2px}
      .nb-car{position:relative;margin:clamp(20px,2.6vw,30px) 0}
      .nb-car-track{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;border-radius:12px;scrollbar-width:none;background:#f4f7fd}
      .nb-car-track::-webkit-scrollbar{display:none}
      .nb-car-slide{flex:0 0 100%;scroll-snap-align:start;margin:0;position:relative}
      .nb-car-slide img{display:block;width:100%;height:100%;object-fit:cover}
      .nb-car-slide figcaption{position:absolute;left:0;right:0;bottom:0;padding:10px 14px;font-size:12px;color:#fff;background:linear-gradient(0deg,rgba(8,22,50,.75),rgba(8,22,50,0))}
      .nb-car-nav{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#0b1220;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.2)}
      .nb-car-nav[data-dir='prev']{left:12px}.nb-car-nav[data-dir='next']{right:12px}
      .nb-car-dots{display:flex;justify-content:center;gap:8px;margin-top:12px}
      .nb-car-dot{width:9px;height:9px;padding:0;border-radius:50%;border:0;background:#d5dbe6;cursor:pointer}
      .nb-car-dot[aria-current='true']{background:#1360ee}
      .nb-link-card{display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:0;margin:clamp(20px,2.6vw,30px) 0;border:1px solid #e7ecf6;border-radius:12px;overflow:hidden;text-decoration:none;background:#fff;transition:border-color .18s ${EASE},box-shadow .18s ${EASE}}
      .nb-link-card[data-image='no']{grid-template-columns:1fr}
      .nb-link-card:hover{border-color:#cfdcf5;box-shadow:0 14px 30px -18px rgba(11,18,32,.35)}
      .nb-link-body{padding:16px 18px;display:flex;flex-direction:column;gap:6px;min-width:0}
      .nb-link-source{font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#1360ee}
      .nb-link-title{font-size:15.5px;font-weight:760;line-height:1.35;color:#0b1220}
      .nb-link-desc{font-size:13.5px;line-height:1.6;color:#5b6474}
      .nb-link-card img{width:100%;height:100%;object-fit:cover;min-height:120px}
      @media(max-width:620px){.nb-link-card{grid-template-columns:1fr}.nb-link-card img{order:-1;aspect-ratio:16/9;min-height:0}}
      .nb-doc{display:flex;align-items:center;gap:14px;padding:14px 16px;border:1px solid #e7ecf6;border-radius:12px;text-decoration:none;background:#fff;transition:border-color .18s ${EASE},background .18s ${EASE}}
      .nb-doc:hover{border-color:#cfdcf5;background:#f8faff}
      .nb-doc-ico{flex-shrink:0;width:42px;height:42px;border-radius:10px;display:grid;place-items:center;background:#fdecec;color:#d92d20;font-size:11px;font-weight:800}
      .nb-doc-text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
      .nb-doc-title{font-size:14.5px;font-weight:700;color:#0b1220;overflow:hidden;text-overflow:ellipsis}
      .nb-doc-meta{font-size:12px;color:#8a93a4}
      .nb-doc-cta{font-size:13px;font-weight:700;color:#1360ee;white-space:nowrap}
      .nb-doc-single{margin:clamp(18px,2.2vw,26px) 0}
      .nb-docs{margin:clamp(30px,3.2vw,42px) 0 0}.nb-docs-list{display:grid;gap:10px;margin-top:12px}
      .nb-panel{margin:0 0 clamp(24px,3vw,36px);padding:clamp(18px,2.2vw,26px);border:1px solid #d9e6fb;border-radius:14px;background:#f5f9ff}
      .nb-panel-title{margin:0 0 14px;font-size:17px;font-weight:790;color:#0b1220;letter-spacing:-.01em}
      .nb-kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px 22px;margin:0}
      .nb-kv div{min-width:0}.nb-kv dt{font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#6b7484;margin-bottom:4px}
      .nb-kv dd{margin:0;font-size:14.5px;line-height:1.55;color:#16233a}
      .nb-kv a{color:#1360ee;font-weight:600;text-decoration:none}.nb-kv a:hover{text-decoration:underline}
      .nb-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
      .nb-badge{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:4px 9px;border-radius:6px;background:#e7effd;color:#1360ee}
      .nb-badge--past{background:#eef0f4;color:#6b7484}
      .nb-sessions{margin:18px 0 0;padding:0;list-style:none;display:grid;gap:10px}
      .nb-sessions li{padding:12px 14px;border-radius:10px;background:#fff;border:1px solid #e7ecf6}
      .nb-sessions b{display:block;font-size:14px;color:#0b1220;margin-bottom:3px}.nb-sessions span{font-size:12.5px;color:#6b7484}
      .nb-profile-head{display:flex;align-items:center;gap:14px;margin-bottom:16px}
      .nb-logo{width:64px;height:64px;border-radius:12px;object-fit:contain;background:#fff;border:1px solid #e7ecf6;padding:6px;flex-shrink:0}
      .nb-profile-name{margin:0;font-size:18px;font-weight:790;color:#0b1220}
      .nb-profile-meta{margin:2px 0 0;font-size:13px;color:#6b7484}
      .nb-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:0 0 16px;padding:0;list-style:none}
      .nb-metrics li{padding:14px;border-radius:12px;background:#fff;border:1px solid #e7ecf6}
      .nb-metrics b{display:block;font-size:24px;font-weight:800;color:#1360ee;letter-spacing:-.02em}.nb-metrics span{font-size:12.5px;color:#5b6474}
      .nb-quote{margin:0;padding:4px 0 4px 18px;border-left:3px solid #1360ee;font-size:15.5px;line-height:1.7;font-style:italic;color:#16233a}
      .nb-quote cite{display:block;margin-top:6px;font-size:12.5px;font-style:normal;color:#6b7484}
      .nb-release-head{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px}
      .nb-version{font-size:14px;font-weight:800;color:#fff;background:#1360ee;padding:5px 11px;border-radius:7px}
      .nb-products{display:flex;flex-wrap:wrap;gap:6px}.nb-products span{font-size:12px;font-weight:650;color:#3a4558;background:#fff;border:1px solid #e2e8f2;padding:4px 9px;border-radius:999px}
      .nb-changes h3{margin:16px 0 8px;font-size:14px;font-weight:780;color:#0b1220}
      .nb-changes ul{margin:0;padding:0;list-style:none;display:grid;gap:7px}
      .nb-changes li{position:relative;padding-left:22px;font-size:14.5px;line-height:1.6;color:#4b5464}
      .nb-changes li::before{content:'';position:absolute;left:4px;top:.62em;width:7px;height:7px;border-radius:50%;background:var(--dot,#1360ee)}
      .nb-source{display:flex;align-items:center;flex-wrap:wrap;gap:14px}
      .nb-source img{height:36px;width:auto;max-width:140px;object-fit:contain}
      .nb-source-text{flex:1;min-width:200px;font-size:14px;color:#4b5464;line-height:1.5}.nb-source-text b{color:#0b1220}
      .nb-tags{display:flex;flex-wrap:wrap;gap:8px;margin:clamp(26px,3vw,36px) 0 0}
      .nb-tags a{font-size:12.5px;font-weight:650;color:#3a4558;text-decoration:none;background:#f2f5fa;border:1px solid #e2e8f2;padding:5px 11px;border-radius:999px}
      .nb-tags a:hover{color:#1360ee;border-color:#cfdcf5}
      @media(prefers-reduced-motion:reduce){.nb-car-track{scroll-behavior:auto}.nb-play,.nb-btn,.nb-doc,.nb-link-card{transition:none}}
    `}</style>
  );
}

function PlayIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7L8 5Z" />
    </svg>
  );
}

function embedUrl(video: VideoData): string | null {
  if (video.provider === "youtube" && video.youtubeId)
    return `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`;
  if (video.provider === "vimeo") {
    let url: URL;
    try {
      url = new URL(video.url);
    } catch {
      return null;
    }
    const id = url.pathname.split("/").find((part) => /^\d{5,12}$/.test(part));
    return id ? `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1` : null;
  }
  return null;
}

/**
 * Uploaded files play in a native player that loads nothing until played.
 * YouTube/Vimeo show a poster and only load the third-party player on click,
 * so an article with videos costs no extra scripts on page load.
 */
export function VideoPlayer({ video, title, caption }: { video: VideoData; title: string; caption?: string }) {
  const [playing, setPlaying] = useState(false);
  const poster = videoPoster(video);
  const label = video.title || title;
  const duration = durationLabel(video.durationSeconds);
  if (video.provider === "file")
    return (
      <figure className="nb-video">
        <div className="nb-video-frame">
          <video controls preload="none" playsInline poster={poster?.src} aria-label={label}>
            <source src={video.url} {...(video.mimeType ? { type: video.mimeType } : {})} />
          </video>
        </div>
        {caption && <figcaption className="nb-caption">{caption}</figcaption>}
      </figure>
    );
  const embed = embedUrl(video);
  if (!embed)
    return (
      <p className="nb-video-link">
        <a href={video.url} target="_blank" rel="noopener noreferrer" className="nb-btn">
          Watch the video ↗
        </a>
      </p>
    );
  return (
    <figure className="nb-video">
      <div className="nb-video-frame">
        {playing ? (
          <iframe
            src={embed}
            title={label}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button type="button" className="nb-video-facade" onClick={() => setPlaying(true)} aria-label={`Play video: ${label}`}>
            {poster && <img src={poster.src} alt="" loading="lazy" decoding="async" />}
            <span className="nb-play">
              <PlayIcon />
            </span>
            {duration && <span className="nb-dur">{duration}</span>}
          </button>
        )}
      </div>
      {caption && <figcaption className="nb-caption">{caption}</figcaption>}
    </figure>
  );
}

const ASPECT: Record<Exclude<CarouselAspect, "auto">, string> = { "16:9": "16 / 9", "4:3": "4 / 3", "1:1": "1 / 1" };

export function Carousel({ images, autoplay, aspect = "auto" }: { images: ImageData[]; autoplay?: boolean; aspect?: CarouselAspect }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const first = images[0];
  const ratio = aspect === "auto" ? `${first.width} / ${first.height}` : ASPECT[aspect];
  const current = () => {
    const el = track.current;
    return el ? Math.round(el.scrollLeft / Math.max(1, el.clientWidth)) : 0;
  };
  const go = (next: number) => {
    const el = track.current;
    if (!el) return;
    const target = (next + images.length) % images.length;
    el.scrollTo({ left: target * el.clientWidth });
  };
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => {
    if (!autoplay || paused || images.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const el = track.current;
      if (!el || document.visibilityState !== "visible") return;
      const next = (Math.round(el.scrollLeft / Math.max(1, el.clientWidth)) + 1) % images.length;
      el.scrollTo({ left: next * el.clientWidth });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [autoplay, paused, images.length]);
  return (
    <section
      className="nb-car"
      aria-roledescription="carousel"
      aria-label="Image gallery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="nb-car-track" ref={track} style={{ aspectRatio: ratio }}>
        {images.map((image, i) => (
          <figure
            key={i}
            className="nb-car-slide"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${images.length}`}
          >
            <img
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              loading={i === 0 ? undefined : "lazy"}
              decoding="async"
            />
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {images.length > 1 && (
        <>
          <button type="button" className="nb-car-nav" data-dir="prev" aria-label="Previous image" onClick={() => go(current() - 1)}>
            ‹
          </button>
          <button type="button" className="nb-car-nav" data-dir="next" aria-label="Next image" onClick={() => go(current() + 1)}>
            ›
          </button>
          <div className="nb-car-dots">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                className="nb-car-dot"
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export function LinkCard({
  url,
  title,
  description,
  source,
  image,
}: {
  url: string;
  title: string;
  description?: string;
  source?: string;
  image: ImageData | null;
}) {
  let host = "";
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    /* validated upstream */
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="nb-link-card" data-image={image ? "yes" : "no"}>
      <span className="nb-link-body">
        <span className="nb-link-source">{source || host} ↗</span>
        <span className="nb-link-title">{title}</span>
        {description && <span className="nb-link-desc">{description}</span>}
      </span>
      {image && <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />}
    </a>
  );
}

function fileSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function DocumentLink({ document, className = "nb-doc" }: { document: DocumentData; className?: string }) {
  return (
    <a href={document.src} target="_blank" rel="noopener noreferrer" className={className}>
      <span className="nb-doc-ico" aria-hidden="true">
        PDF
      </span>
      <span className="nb-doc-text">
        <span className="nb-doc-title">{document.title}</span>
        <span className="nb-doc-meta">
          {document.fileName} · {fileSize(document.size)}
        </span>
      </span>
      <span className="nb-doc-cta">Download</span>
    </a>
  );
}

export function DocumentsList({ documents }: { documents: DocumentData[] }) {
  if (!documents.length) return null;
  return (
    <section className="nb-docs" aria-label="Downloads">
      <h2 className="ba-h2" style={{ marginTop: 0 }}>
        Downloads
      </h2>
      <div className="nb-docs-list">
        {documents.map((document) => (
          <DocumentLink key={document.src} document={document} />
        ))}
      </div>
    </section>
  );
}

function venueLines(venue: EventVenue) {
  const place = [venue.hall && `Hall ${venue.hall}`, venue.stand && `Stand ${venue.stand}`].filter(Boolean).join(", ");
  const address = [venue.address, venue.city, venue.country].filter(Boolean).join(", ");
  return { place, address };
}

const ATTENDANCE: Record<EventDetails["attendance"], string> = {
  in_person: "In person",
  online: "Online",
  hybrid: "In person & online",
};

export function EventCard({ event, upcoming }: { event: EventDetails; upcoming: boolean }) {
  const time = eventTimeLabel(event);
  const venue = event.venue ? venueLines(event.venue) : null;
  return (
    <section className="nb-panel" aria-label="Event details">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
        <h2 className="nb-panel-title" style={{ margin: 0 }}>
          Event details
        </h2>
        <span className={upcoming ? "nb-badge" : "nb-badge nb-badge--past"}>{upcoming ? "Upcoming" : "Past event"}</span>
      </div>
      <dl className="nb-kv">
        <div>
          <dt>Date</dt>
          <dd>
            {eventDateLabel(event)}
            {time && (
              <>
                <br />
                {time}
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>Format</dt>
          <dd>{ATTENDANCE[event.attendance]}</dd>
        </div>
        {event.venue && (event.venue.name || venue?.place || venue?.address) && (
          <div>
            <dt>Venue</dt>
            <dd>
              {event.venue.name}
              {venue?.place && (
                <>
                  {event.venue.name && <br />}
                  {venue.place}
                </>
              )}
              {venue?.address && (
                <>
                  <br />
                  {venue.address}
                </>
              )}
              {event.venue.mapUrl && (
                <>
                  <br />
                  <a href={event.venue.mapUrl} target="_blank" rel="noopener noreferrer">
                    View map ↗
                  </a>
                </>
              )}
            </dd>
          </div>
        )}
      </dl>
      {upcoming && (event.registrationUrl || event.onlineUrl) && (
        <div className="nb-actions">
          {event.registrationUrl && (
            <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className="nb-btn">
              Register ↗
            </a>
          )}
          {event.onlineUrl && (
            <a href={event.onlineUrl} target="_blank" rel="noopener noreferrer" className="nb-btn nb-btn--ghost">
              Join online ↗
            </a>
          )}
        </div>
      )}
      {event.sessions.length > 0 && (
        <ul className="nb-sessions" aria-label="Sessions">
          {event.sessions.map((session, i) => {
            const v = session.venue ? venueLines(session.venue) : null;
            const when = [
              eventDateLabel(session),
              session.startTime && `${session.startTime}${session.endTime ? ` – ${session.endTime}` : ""}`,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <li key={i}>
                <b>{session.title}</b>
                <span>
                  {when}
                  {session.venue?.name ? ` · ${session.venue.name}` : ""}
                  {v?.place ? ` · ${v.place}` : ""}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function CustomerProfileCard({ profile }: { profile: CustomerProfile }) {
  const meta = [profile.industry, profile.country].filter(Boolean).join(" · ");
  return (
    <section className="nb-panel" aria-label="Customer profile">
      <div className="nb-profile-head">
        {profile.logo && (
          <img className="nb-logo" src={profile.logo.src} alt={profile.logo.alt || profile.company} width={64} height={64} loading="lazy" />
        )}
        <div>
          <h2 className="nb-profile-name">{profile.company}</h2>
          {(meta || profile.website) && (
            <p className="nb-profile-meta">
              {meta}
              {meta && profile.website ? " · " : ""}
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noopener noreferrer" style={{ color: "#1360ee", fontWeight: 600 }}>
                  Website ↗
                </a>
              )}
            </p>
          )}
        </div>
      </div>
      {profile.metrics.length > 0 && (
        <ul className="nb-metrics">
          {profile.metrics.map((metric, i) => (
            <li key={i}>
              <b>{metric.value}</b>
              <span>{metric.label}</span>
            </li>
          ))}
        </ul>
      )}
      {profile.quote && (
        <blockquote className="nb-quote">
          {profile.quote.text}
          {(profile.quote.person || profile.quote.role) && (
            <cite>{[profile.quote.person, profile.quote.role].filter(Boolean).join(", ")}</cite>
          )}
        </blockquote>
      )}
    </section>
  );
}

const CHANGE_GROUPS = [
  { type: "feature", label: "New features", color: "#1360ee" },
  { type: "improvement", label: "Improvements", color: "#22a06b" },
  { type: "fix", label: "Fixes", color: "#d97706" },
] as const;

export function ReleaseNotesCard({ notes }: { notes: ReleaseNotes }) {
  return (
    <section className="nb-panel" aria-label="Release notes">
      <div className="nb-release-head">
        <span className="nb-version">{notes.version}</span>
        {notes.releaseDate && (
          <time dateTime={notes.releaseDate} style={{ fontSize: 13, color: "#6b7484" }}>
            Released {dateLabel(notes.releaseDate)}
          </time>
        )}
      </div>
      {notes.products.length > 0 && (
        <div className="nb-products" aria-label="Products">
          {notes.products.map((product) => (
            <span key={product}>{product}</span>
          ))}
        </div>
      )}
      <div className="nb-changes">
        {CHANGE_GROUPS.map((group) => {
          const changes = notes.changes.filter((c) => c.type === group.type);
          return changes.length ? (
            <div key={group.type}>
              <h3>{group.label}</h3>
              <ul style={{ "--dot": group.color } as CSSProperties}>
                {changes.map((change, i) => (
                  <li key={i}>{change.text}</li>
                ))}
              </ul>
            </div>
          ) : null;
        })}
      </div>
    </section>
  );
}

export function ExternalSourceCard({ source }: { source: ExternalSource }) {
  return (
    <section className="nb-panel" aria-label="Original article">
      <div className="nb-source">
        {source.logo && (
          <img src={source.logo.src} alt={source.logo.alt || source.publication} width={source.logo.width} height={source.logo.height} loading="lazy" />
        )}
        <p className="nb-source-text" style={{ margin: 0 }}>
          Originally published by <b>{source.publication}</b>
          {source.publishedAt && <> on {dateLabel(source.publishedAt)}</>}.
        </p>
        <a href={source.url} target="_blank" rel="noopener noreferrer" className="nb-btn">
          Read on {source.publication} ↗
        </a>
      </div>
    </section>
  );
}
