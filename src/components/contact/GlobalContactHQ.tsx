import Image from 'next/image'

// Global contact page, first section after the hero: the UAE head office as the
// large office card from locator.ae (same design), with its map as the second card.

const EASE = 'cubic-bezier(.22,.61,.36,1)'

const DUBAI_MAP_URL =
  'https://www.google.com/maps/place/Locator+GPS+Tracker+for+Car+Dubai/@25.2194077,55.2798261,17z/data=!3m1!4b1!4m6!3m5!1s0x3e5f42d64d345f65:0xf2109013bb2bffd7!8m2!3d25.2194077!4d55.2798261!16s%2Fg%2F11h0gttlv?entry=ttu&g_ep=EgoyMDI2MTAwNy4wIKXMDSoASAFQAw%3D%3D'
const DUBAI_MAP_EMBED_URL = 'https://maps.google.com/maps?q=25.2194077%2C55.2798261&z=17&output=embed'

const OFFICE = {
  city: 'Dubai',
  emirate: 'Emirate of Dubai',
  badge: 'Head Office',
  img: '/contact/dubai-office.webp',
  imgAlt: 'Locator Dubai — Sheikh Zayed Road and the Downtown skyline at sunset',
  address: 'Locator GPS Tracker for Car Dubai, City Tower 2, Sheikh Zayed Road, Trade Center First,\nDubai, United Arab Emirates',
  phone: '+971 4 354 7766',
  phoneHref: 'tel:+97143547766',
  email: 'info@locator.ae',
  hours: 'Mon – Sat · 9:00 AM – 6:00 PM',
}

const PinIcon = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" />
  </svg>
)
const PhoneIcon = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.73 12 19.79 19.79 0 0 1 1.67 3.43 2 2 0 0 1 3.66 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8 8.09a16 16 0 0 0 5.91 5.91l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const MailIcon = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="2" />
    <path d="m3.5 7.5 8.5 6 8.5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const ClockIcon = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
    <path d="M12 7v5.2l3.2 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function GlobalContactHQ() {
  return (
    <section className="gch" id="head-office" aria-labelledby="gch-heading">
      <style href="ct-globalcontacthq" precedence="medium">{`
        .gch {
          position: relative; overflow: hidden;
          background: radial-gradient(120% 80% at 50% -20%, #eff4ff 0%, #f7f9fd 45%, #ffffff 100%);
          padding: clamp(52px,7vw,92px) 28px clamp(48px,6vw,80px);
        }

        /* Faint road network behind everything, as on locator.ae. */
        .gch-roads { position: absolute; inset: 0; z-index: 0; pointer-events: none; opacity: .55; }
        .gch-roads svg { width: 100%; height: 100%; }

        .gch-inner { position: relative; z-index: 1; max-width: var(--w-1180); margin: 0 auto; }

        /* ── Header ── */
        .gch-head { text-align: center; margin-bottom: clamp(34px,4.6vw,58px); }
        .gch-pill {
          display: inline-flex; align-items: center; gap: 9px;
          padding: 7px 16px 7px 8px; border-radius: 999px;
          background: #fff; border: 1px solid #e2e9f6;
          box-shadow: 0 10px 26px -16px rgba(20,40,90,.5);
          font-size: max(clamp(12px,1.05vw,13.5px), min(0.938vw, 19.57px)); font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: #1360ee;
        }
        .gch-pill img { border-radius: 50%; display: block; }
        .gch-title {
          margin: clamp(10px,1.2vw,14px) 0 0;
          font-size: max(clamp(30px,3.6vw,46px), min(3.194vw, 66.7px)); font-weight: 800;
          letter-spacing: -.035em; line-height: 1.05; color: #1d1d1f;
        }
        .gch-title span {
          background: linear-gradient(180deg, #1d1d1f 0%, #1d1d1f 48%, #1360ee 148%);
          -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
        }
        .gch-sub { margin: clamp(12px,1.5vw,18px) auto 0; max-width: 54ch; font-size: max(clamp(14px,1.2vw,16px), min(1.111vw, 23.2px)); line-height: 1.7; color: #6e6e73; }

        /* ── Two panels: office, map ── */
        .gch-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(16px,2vw,26px); align-items: stretch; }
        @media (max-width: 860px) { .gch-grid { grid-template-columns: 1fr; } }

        .gch-card {
          position: relative; overflow: hidden; display: flex; flex-direction: column;
          background: rgba(255,255,255,.9);
          -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
          border: 1px solid #e5eaf4; border-radius: 26px;
          box-shadow: 0 30px 64px -40px rgba(20,40,90,.55);
          transition: transform .3s ${EASE}, box-shadow .3s ${EASE}, border-color .3s ${EASE};
        }
        .gch-card:hover { transform: translateY(-5px); border-color: #cfdcf6; box-shadow: 0 44px 80px -40px rgba(19,96,238,.5); }

        /* Photo header in the office photo's own 1676x938 shape, shown whole. */
        .gch-media { position: relative; aspect-ratio: 1676 / 938; overflow: hidden; background: #0b1220; }
        .gch-media img { object-fit: contain; transition: transform .7s ${EASE}; }
        .gch-card:hover .gch-media img { transform: scale(1.09); }
        .gch-media-scrim {
          position: absolute; inset: 0; z-index: 1;
          background: linear-gradient(0deg, rgba(4,8,18,.32) 0%, rgba(4,8,18,.18) 34%, rgba(4,8,18,.03) 66%, rgba(4,8,18,.09) 100%);
        }
        .gch-badge {
          position: absolute; z-index: 2; top: clamp(12px,1.6vw,17px); right: clamp(14px,1.8vw,20px);
          display: inline-flex; align-items: center; gap: 7px;
          padding: 7px 14px; border-radius: 999px;
          background: rgba(255,255,255,.16); color: #fff;
          border: 1px solid rgba(255,255,255,.3);
          -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
          font-size: var(--f-10-5); font-weight: 800; letter-spacing: .1em; text-transform: uppercase; white-space: nowrap;
        }
        .gch-badge i { width: 6px; height: 6px; border-radius: 50%; background: #6fa8ff; box-shadow: 0 0 0 3px rgba(111,168,255,.28); }
        .gch-media-copy {
          position: absolute; z-index: 2; left: clamp(18px,2.2vw,26px); right: clamp(18px,2.2vw,26px);
          bottom: clamp(16px,2vw,22px);
        }
        .gch-city {
          margin: 0; font-size: max(clamp(26px,3.2vw,40px), min(2.778vw, 58px)); font-weight: 800;
          letter-spacing: -.035em; line-height: 1.05; color: #fff;
          text-shadow: 0 2px 4px rgba(0,0,0,.4), 0 10px 30px rgba(0,0,0,.35);
        }
        .gch-emirate { margin: 7px 0 0; font-size: var(--f-12-5); font-weight: 600; letter-spacing: .02em; color: rgba(255,255,255,.76); }

        .gch-body {
          position: relative; display: flex; flex-direction: column; flex: 1;
          padding: clamp(22px,2.6vw,32px) clamp(22px,2.6vw,34px) clamp(24px,2.8vw,34px);
        }
        .gch-body::after {
          content: ''; position: absolute; z-index: 0; right: -20%; bottom: -34%;
          width: 60%; aspect-ratio: 1; border-radius: 50%;
          background: radial-gradient(closest-side, rgba(19,96,238,.14), transparent 72%);
          opacity: .7; transition: opacity .3s ${EASE}, transform .45s ${EASE}; pointer-events: none;
        }
        .gch-card:hover .gch-body::after { opacity: 1; transform: scale(1.12); }
        .gch-body > * { position: relative; z-index: 1; }

        .gch-rows { display: flex; flex-direction: column; gap: clamp(14px,1.6vw,18px); }
        .gch-row { display: grid; grid-template-columns: 40px 1fr; gap: 13px; align-items: flex-start; }
        .gch-row-ic {
          width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center;
          background: #fff; border: 1px solid #e6ecf7; color: #1360ee;
          box-shadow: 0 8px 18px -14px rgba(20,40,90,.7);
          transition: transform .22s ${EASE};
        }
        .gch-card:hover .gch-row-ic { transform: translateY(-1px); }
        .gch-row-ic svg { width: 18px; height: 18px; }
        .gch-row-label { font-size: var(--f-10-5); font-weight: 800; letter-spacing: .13em; text-transform: uppercase; color: #9aa3b2; }
        .gch-row-value {
          display: block; margin-top: 4px; white-space: pre-line;
          font-size: var(--f-14-5); font-weight: 600; line-height: 1.6; color: #1d1d1f;
          text-decoration: none; transition: color .18s ${EASE};
        }
        a.gch-row-value:hover { color: #1360ee; }

        /* ── Map card: the map fills the whole panel, as tall as the office card ── */
        .gch-map { position: relative; flex: 1; min-height: 340px; }
        .gch-map iframe { position: absolute; inset: 0; display: block; width: 100%; height: 100%; border: 0; }
        .gch-map-pill {
          position: absolute; left: 16px; bottom: 16px; z-index: 1;
          display: inline-flex; align-items: center; gap: 7px;
          background: #1360ee; color: #fff; border-radius: 999px; padding: 9px 16px;
          font-size: var(--f-11-5); font-weight: 700; letter-spacing: .04em; text-decoration: none;
          box-shadow: 0 8px 20px rgba(19,96,238,.4);
          transition: transform .18s ${EASE}, background .18s ${EASE};
        }
        .gch-map-pill:hover { background: #0d4fd4; transform: translateY(-2px); }

        @media (prefers-reduced-motion: reduce) {
          .gch-card, .gch-body::after, .gch-media img, .gch-row-ic, .gch-map-pill { transition: none; }
        }
      `}</style>

      {/* Stylised road network — decorative only. */}
      <div className="gch-roads" aria-hidden="true">
        <svg viewBox="0 0 1440 620" preserveAspectRatio="none" fill="none">
          <g stroke="#1360ee" strokeOpacity=".16" strokeWidth="1.6" strokeLinecap="round">
            <path d="M-20 118 C 260 96, 470 168, 720 150 S 1180 74, 1460 108" />
            <path d="M-20 300 C 300 268, 520 352, 760 330 S 1200 250, 1460 292" />
            <path d="M-20 492 C 240 470, 500 540, 742 512 S 1200 430, 1460 470" />
            <path d="M226 -20 C 250 160, 196 330, 240 640" />
            <path d="M700 -20 C 726 180, 668 380, 712 640" />
            <path d="M1168 -20 C 1196 170, 1138 360, 1182 640" />
          </g>
          <g stroke="#1360ee" strokeOpacity=".26" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="10 14">
            <path d="M-20 214 C 320 186, 560 254, 820 226 S 1220 158, 1460 196" />
          </g>
        </svg>
      </div>

      <div className="gch-inner">
        <div className="gch-head" data-reveal>
          <span className="gch-pill">
            <Image src="/flags/uae.svg" alt="UAE flag" width={22} height={22} />
            Head office
          </span>
          <h2 className="gch-title" id="gch-heading"><span>Visit Our UAE Head Office</span></h2>
          <p className="gch-sub">
            City Tower 2 on Sheikh Zayed Road. Drop in during working hours, or get directions from the map.
          </p>
        </div>

        <div className="gch-grid">
          <article className="gch-card" data-reveal="left">
            <div className="gch-media">
              <Image src={OFFICE.img} alt={OFFICE.imgAlt} fill sizes="(max-width: 860px) 100vw, 50vw" />
              <div className="gch-media-scrim" />
              <span className="gch-badge"><i />{OFFICE.badge}</span>
              <div className="gch-media-copy">
                <h3 className="gch-city">{OFFICE.city} Office</h3>
                <p className="gch-emirate">{OFFICE.emirate}</p>
              </div>
            </div>

            <div className="gch-body">
              <div className="gch-rows">
                <div className="gch-row">
                  <span className="gch-row-ic">{PinIcon}</span>
                  <div style={{ minWidth: 0 }}>
                    <span className="gch-row-label">Address</span>
                    <a className="gch-row-value" href={DUBAI_MAP_URL} target="_blank" rel="noopener noreferrer">{OFFICE.address}</a>
                  </div>
                </div>
                <div className="gch-row">
                  <span className="gch-row-ic">{PhoneIcon}</span>
                  <div style={{ minWidth: 0 }}>
                    <span className="gch-row-label">Phone</span>
                    <a className="gch-row-value" href={OFFICE.phoneHref}>{OFFICE.phone}</a>
                  </div>
                </div>
                <div className="gch-row">
                  <span className="gch-row-ic">{MailIcon}</span>
                  <div style={{ minWidth: 0 }}>
                    <span className="gch-row-label">Email</span>
                    <a className="gch-row-value" href={`mailto:${OFFICE.email}`}>{OFFICE.email}</a>
                  </div>
                </div>
                <div className="gch-row">
                  <span className="gch-row-ic">{ClockIcon}</span>
                  <div style={{ minWidth: 0 }}>
                    <span className="gch-row-label">Working hours</span>
                    <span className="gch-row-value">{OFFICE.hours}</span>
                  </div>
                </div>
              </div>
            </div>
          </article>

          <article className="gch-card" data-reveal="right" aria-label="Dubai head office on the map">
            <div className="gch-map">
              <iframe
                title="Locator GPS Tracker for Car Dubai — Map"
                src={DUBAI_MAP_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a className="gch-map-pill" href={DUBAI_MAP_URL} target="_blank" rel="noopener noreferrer">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                </svg>
                Get directions
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
