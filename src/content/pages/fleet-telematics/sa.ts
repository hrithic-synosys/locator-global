import type { FleetOverride } from "./schema";

const title = "Fleet Telematics & GPS Tracking in Saudi Arabia | LOCATOR";
const description = "Track vehicles, trips and drivers across Saudi Arabia with LOCATOR fleet telematics: live GPS tracking, route history, idle alerts and service reminders.";

export const saFleetTelematics = {
  seo: {
    title,
    description,
    absoluteTitle: true,
    ogTitle: title,
    ogDescription: description,
    keywords: [
      "fleet telematics Saudi Arabia",
      "fleet management software Saudi Arabia",
      "GPS fleet tracking Saudi Arabia",
      "vehicle telematics KSA",
      "fleet tracking dashboard Saudi Arabia",
      "idle time monitoring Saudi Arabia",
      "geofencing fleet Saudi Arabia",
      "route optimisation software Saudi Arabia",
      "fleet maintenance software Saudi Arabia",
      "field task management Saudi Arabia",
      "fleet reports Saudi Arabia",
    ],
  },
  sectionOrder: ["hero", "benefits", "showcase", "industries", "process", "videoTelematics", "whyChoose", "blogs", "faq", "finalCta"],
  enabled: { statistics: false, videoPlayer: false },
  hero: {
    label: "Fleet Telematics",
    heading: "Improve Fleet Operations in Saudi Arabia with GPS Tracking & Telematics",
    paragraphs: ["Track your vehicles, monitor every trip and manage your Saudi fleet from one platform."],
    primaryCta: { label: "Get a Quote" },
    secondaryCta: { label: "Explore Solutions", href: "#benefits" },
    secondaryIsLink: true,
  },
  benefits: {
    heading: "GPS Tracking & Fleet Telematics Features",
    items: {
      liveGps: { short: "Shows your vehicles on a live map across Saudi Arabia and their reported locations throughout the working day." },
      dashboard: { short: "Brings vehicle status, trip information and fleet reports into one place for your whole Saudi operation." },
      idle: { short: "Flags vehicles idling longer than expected, so you can review how they are being used." },
      afterHours: { short: "Notifies you when vehicles move outside your working hours, where supported." },
      routeHistory: { short: "Lets you review past trips, stops and route details for every vehicle in the fleet." },
      maintenance: { short: "Helps you track scheduled servicing and maintenance across the fleet." },
      tasks: { short: "Assigns jobs to field staff and tracks task progress through the supported workflow." },
      expenses: { short: "Records and reviews fleet-related expenses from the mobile app." },
      geofence: { short: "Sets virtual boundaries around depots, offices and customer sites to monitor vehicle movement." },
      routePlanning: {
        label: "AI Route Optimisation",
        short: "Uses route-planning features to review journeys and find ways to improve operations.",
      },
    },
  },
  showcase: {
    heading: "Live Vehicle Visibility & Fleet Intelligence",
    paragraphs: [],
    subheading: "",
    secondaryParagraphs: [],
    order: ["liveGps", "dashboard", "idle", "afterHours", "routeHistory", "maintenance"],
    items: {
      liveGps: { desc: "See where every vehicle is, across the Kingdom." },
      dashboard: { desc: "Trips, status and reports in one view." },
      idle: { desc: "Spot vehicles idling longer than they should." },
      afterHours: { desc: "Know when a vehicle moves outside working hours." },
      routeHistory: { desc: "Review yesterday’s trips, stops and timings." },
      maintenance: { desc: "Stay ahead of servicing across the fleet." },
    },
  },
  industries: {
    order: ["fmcg"],
    items: {
      fmcg: {
        title: "FMCG & Distribution",
        desc: "GPS telematics for vans, pickups, mini-trucks and delivery bikes tracks distributor and supermarket deliveries across Saudi Arabia in real time. For FMCG companies supplying retail in Riyadh, Jeddah and the Eastern Province, it helps reduce fuel loss, improve routing, support maintenance schedules, monitor driver behaviour and prevent delays on time-sensitive runs.",
        vehicles: ["Delivery vans", "Pickups", "Mini-trucks", "Delivery bikes"],
      },
    },
    cta: { label: "Explore Industry Solutions", href: "/industries" },
  },
  process: {
    paragraphs: [],
    closingParagraphs: [],
    cta: { label: "Book a Free Site Visit" },
    items: {
      assessment: { title: "Fleet Assessment", desc: "Discuss your fleet size, vehicle types and tracking needs with the team." },
      installation: { title: "Device Installation", desc: "Arrange installation of compatible GPS devices on your vehicles." },
      configuration: { desc: "Set up vehicle records, dashboard access and the alerts your operation needs." },
      training: { desc: "Learn the platform and review the features included in your solution." },
    },
  },
  videoTelematics: {
    paragraphs: ["Add video to your Saudi fleet with AI dash cameras and MDVR systems for driver monitoring and incident review."],
    stats: [],
    cta: { label: "Explore Video Telematics", href: "/service/video-telematics" },
    items: {
      liveVideo: { title: "Live HD Video", desc: "View live footage from the cab and the road while vehicles are on the move." },
      safety: { title: "Driver Safety", desc: "Audible in-cab alerts prompt drivers to correct risky behaviour as it happens." },
      monitoring: { desc: "AI detection flags drowsiness and distraction so managers can coach early." },
      incidentReview: { title: "Incident Review", desc: "Recorded footage settles what happened after a collision or a dispute." },
    },
  },
  whyChoose: {
    heading: "Why Businesses Choose LOCATOR",
    order: ["features", "fleets", "information", "integration"],
    items: {
      features: { title: "Useful Fleet Features", desc: "Track vehicles, review journeys and manage fleet information in one platform." },
      fleets: { title: "Solutions for Different Fleets", desc: "Tracking options for cars, vans, trucks, buses and compatible equipment.", accent: "#1360ee", assetIndex: 1 },
      information: { title: "Clear Fleet Information", desc: "Alerts and reports help you understand vehicle activity and spot issues early.", accent: "#1360ee", assetIndex: 0 },
      integration: { title: "Software Integration", desc: "Connects with supported third-party systems where compatible." },
    },
  },
  blogs: { eyebrow: "Fleet Intelligence", heading: "Insights from the road", paragraphs: [], allArticlesLabel: "All Articles" },
  faq: {
    categories: [
      { id: "all", label: "All questions" },
      { id: "installation", label: "Installation" },
      { id: "platform", label: "Platform & App" },
      { id: "coverage", label: "Coverage" },
    ],
    order: ["installation", "vehicles", "dashboard", "alerts", "app", "coverage"],
    items: {
      installation: { cat: "installation", q: "How long does GPS device installation take?", a: "It depends on the vehicle, the device and the wiring involved. Contact the team for an estimate for your fleet in Saudi Arabia." },
      vehicles: { cat: "installation", q: "What vehicles can LOCATOR track?", a: "Compatible cars, vans, trucks, buses, motorcycles and selected machinery or equipment." },
      dashboard: { cat: "platform", q: "Can I monitor multiple vehicles in one dashboard?", a: "Yes. One interface can show multiple connected vehicles. Fleet size and available features depend on your configuration." },
      alerts: { cat: "platform", q: "Can I receive alerts when a vehicle moves after working hours?", a: "Compatible configurations can notify authorised users when a vehicle moves outside the working hours you set." },
      app: { cat: "platform", q: "Does LOCATOR provide a mobile app?", a: "LOCATOR supports mobile workflows for field operations. Available features depend on the app and the services you select." },
      coverage: { cat: "coverage", q: "Can I track vehicles across Saudi Arabia?", a: "LOCATOR is established in the UAE and works with businesses across the GCC. For Saudi Arabia, confirm device availability, installation and support with the team before you commit." },
    },
  },
  finalCta: {
    heading: "Put Your Fleet on One Connected Platform",
    accent: "",
    paragraphs: ["See where your vehicles are, review each day’s trips and manage your Saudi operation from a single platform. Tell our team about your fleet and the problems you are trying to solve, and we will show you how LOCATOR fits."],
    primaryCta: { label: "Get a Quote" },
    secondaryCta: { label: "Book a Free Demo" },
    contactCta: { label: "Contact our team", href: "/contact" },
    trustItems: [],
  },
} satisfies FleetOverride;
