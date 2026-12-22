import type { FleetOverride } from "./schema";

// Approved Saudi Arabia copy (LOCATOR Saudi Arabia Fleet Telematics content, 19 Dec 2026).
// Section order, titles and anything not set here come from shared.ts, the same
// baseline the Global page uses, including the 12 scroll-revealed GPS Fleet Services panels.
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
  hero: {
    label: "Fleet Telematics",
    heading: "GPS Fleet Telematics Saudi Arabia for Live Vehicle, Driver & Route Visibility",
    paragraphs: [
      "Telematics combines GPS tracking with vehicle and driver data, so you can see where every vehicle is and how it is being used across the Kingdom.",
    ],
    primaryCta: { label: "Get a quote" },
    secondaryCta: { label: "Explore solutions", href: "#benefits" },
    secondaryIsLink: true,
  },
  benefits: {
    eyebrow: "Benefits",
    heading: "What LOCATOR Fleet Telematics Includes",
    items: {
      liveGps: { short: "Monitor vehicles and drivers live." },
      dashboard: { short: "Trip insights, vehicle status and a performance overview in one view." },
      idle: { short: "Flags long idling to reduce fuel waste." },
      afterHours: { short: "Alerts for unauthorised movement outside office hours." },
      routeHistory: { short: "Trip logs, driver activity and delivery proof." },
      maintenance: { short: "Maintenance alerts for oil, tyres and servicing." },
      tasks: { short: "Assign and track driver tasks, linked to LOCATOR Task Manager." },
      expenses: { short: "Log and validate road team expenses." },
      geofence: { short: "Entry and exit alerts for depots, offices and customer sites." },
      routePlanning: { short: "AI-planned routes that cut delays and fuel use." },
    },
  },
  showcase: {
    eyebrow: "Fleet Telematics",
    heading: "Fleet Telematics for Every Industry",
    paragraphs: ["Real-time GPS for drivers, routes and road operations across Saudi Arabia."],
    subheading: "Live Vehicle Visibility & Fleet Intelligence",
    secondaryParagraphs: [],
    items: {
      liveGps: { desc: "See where every vehicle is, across the Kingdom." },
      idle: { desc: "Spot vehicles idling longer than they should." },
      dashboard: { desc: "Trips, status and reports in one view." },
      afterHours: { desc: "Know when a vehicle moves outside working hours." },
      routeHistory: { desc: "Review yesterday’s trips, stops and timings." },
      maintenance: { desc: "Stay ahead of servicing across the fleet." },
    },
  },
  // GPS Fleet Services: the 12 scroll-revealed panels (order, titles and images from shared.ts).
  industries: {
    eyebrow: "GPS Fleet Services",
    items: {
      fmcg: {
        desc: "GPS fleet telematics helps vans, pickups, mini-trucks and delivery bikes track distributor and supermarket deliveries live. It reduces fuel loss, improves route planning, automates maintenance, monitors drivers and prevents delivery delays, giving FMCG companies in Saudi Arabia full control over sales teams and daily stock movement.",
        vehicles: ["Delivery vans", "Pickups", "Mini-trucks", "Delivery bikes"],
      },
      transport: {
        desc: "LOCATOR GPS fleet systems support cars, vans, trucks, buses, bikes and yachts used for cargo, courier and staff transport. It enables live trip tracking, driver behaviour alerts, geofencing and route history, helping Saudi logistics companies reduce accidents, optimise delivery schedules, improve dispatch and resolve claims faster with data proof.",
        vehicles: ["Cars", "Vans", "Trucks", "Buses", "Bikes", "Yachts"],
      },
      construction: {
        desc: "Fleet telematics tracks site cars, pickups, trucks, generators, forklifts, bulldozers, boom loaders, JCBs and loaders. It improves machine utilisation, validates site activity, prevents unauthorised use, sends service reminders and optimises routes, helping Saudi construction firms reduce equipment damage, delays and fuel waste.",
        vehicles: ["Trucks", "Generators", "Forklifts", "Bulldozers", "Boom loaders", "JCBs"],
      },
      facility: {
        desc: "GPS telematics gives real-time oversight on service vans, cars, pickup trucks, forklifts, generators, boom loaders and field machines. It improves task dispatch, idle control, geofence alerts, expense logging and maintenance planning, helping Saudi facility companies solve road team chaos, reduce response time and validate service completion instantly.",
        vehicles: ["Service vans", "Cars", "Pickup trucks", "Forklifts", "Generators", "Boom loaders"],
      },
      healthcare: {
        desc: "For ambulances, cars, vans, pickup trucks, delivery bikes and mobile medical units, GPS telematics ensures live tracking, driver safety alerts, geofenced hospitals and automated service schedules. It improves emergency dispatch, reduces fleet downtime and provides accurate trip logs, helping Saudi healthcare providers deliver faster and safer medical support.",
        vehicles: ["Ambulances", "Cars", "Vans", "Delivery bikes", "Mobile medical units"],
      },
      travel: {
        desc: "GPS fleet systems track tourist cars, vans, buses, bikes, yachts and boats operating on Saudi roads and waters. It improves guest transport scheduling, geofencing attractions, tracking trips and monitoring drivers, helping tourism companies reduce delays, ensure safety, improve driver training and provide a better customer experience.",
        vehicles: ["Tourist cars", "Vans", "Buses", "Bikes", "Yachts", "Boats"],
      },
      rental: {
        desc: "Fleet telematics supports leased cars, vans, buses, bikes, trucks and boats. It tracks vehicle usage, monitors unauthorised trips, sends service alerts and retrieves incident logs instantly. Rental companies in Saudi Arabia benefit from reduced fraud, better asset utilisation, improved maintenance scheduling and faster claims resolution.",
        vehicles: ["Cars", "Vans", "Buses", "Bikes", "Trucks", "Boats"],
      },
      petroleum: {
        desc: "For tankers, trucks, pickups, cars, generator units, cranes, bulldozers, forklifts, boats and energy assets, GPS telematics tracks fuel transport, field teams and machines live. It reduces fuel theft, monitors driver safety, geofences depots and automates maintenance, helping Saudi energy companies improve compliance and prevent asset misuse.",
        vehicles: ["Tankers", "Trucks", "Cranes", "Bulldozers", "Forklifts", "Boats"],
      },
      vet: {
        desc: "Fleet telematics tracks cars, service vans, bikes, pickup trucks, boats and mobile pet-care units used for rescue and home services. It improves dispatch, monitors drivers, geofences clinics and retrieves trip logs, helping Saudi pet-care providers reduce delays, improve training, validate service and build customer trust.",
        vehicles: ["Cars", "Service vans", "Bikes", "Pickup trucks", "Boats"],
      },
      government: {
        desc: "For cars, pickup trucks, vans, buses, patrol boats, bikes, forklifts, loaders, generators and government machines, GPS telematics ensures live asset tracking, route audit, geofencing and automated service reminders. It improves road-team coordination, enforces compliance, reduces downtime and helps Saudi public services operate faster and more transparently.",
        vehicles: ["Cars", "Vans", "Buses", "Patrol boats", "Forklifts", "Generators"],
      },
      waste: {
        desc: "GPS fleet systems track garbage trucks, pickup fleets, vans, forklifts, loaders, generators and depot machines. It monitors trips, idle time and driver behaviour and geofences yards, helping Saudi waste companies improve driver training, resolve complaints faster, reduce vehicle damage, prevent fraud and strengthen daily collection operations.",
        vehicles: ["Garbage trucks", "Pickup fleets", "Vans", "Forklifts", "Loaders", "Generators"],
      },
      school: {
        desc: "Fleet telematics tracks school buses, vans, cars, bikes, boats and campus machines such as generators and forklifts. It monitors student pickup trips, stop-arm violations and driver behaviour and geofences campuses, helping Saudi schools improve safety, reduce road incidents, enforce compliance and retrieve video or trip evidence quickly.",
        vehicles: ["School buses", "Vans", "Cars", "Bikes", "Boats", "Generators"],
      },
    },
  },
  process: {
    eyebrow: "How it works",
    heading: "Up and Running in 4 Simple Steps",
    paragraphs: [],
    closingParagraphs: [],
    cta: { label: "Book a free site visit" },
    items: {
      assessment: { title: "Free Site Visit", desc: "We assess your fleet and recommend a solution, with no commitment." },
      installation: { title: "Professional Installation", desc: "Certified technicians install the devices, typically 30 to 60 minutes per unit." },
      configuration: { title: "Platform Configuration", desc: "Dashboard, alerts, driver profiles and optional CRM or ERP links." },
      training: { title: "Training & Go Live", desc: "Training on web and mobile, with tracking live within 48 hours." },
    },
  },
  // Counters shown after the steps.
  statistics: {
    heading: "",
    verified: true,
    items: [
      { value: "8+", label: "Years of expertise", side: "left", row: "top", icon: "award" },
      { value: "51,000+", label: "Vehicles tracked daily", side: "left", row: "bottom", icon: "pin" },
      { value: "5,100+", label: "Businesses served", side: "right", row: "top", icon: "smile" },
      { value: "99.9%", label: "Tracking network uptime", side: "right", row: "bottom", icon: "chart" },
    ],
  },
  videoPlayer: {
    eyebrow: "See it in action",
    title: "Watch LOCATOR fleet telematics at work",
    lead: "",
  },
  whyChoose: {
    eyebrow: "Why LOCATOR",
    heading: "Why businesses choose LOCATOR",
    items: {
      features: { title: "Advanced Features", desc: "Advanced, sophisticated tracking features built to keep your vehicles safe." },
      pricing: { title: "Competitive Pricing", desc: "Pricing is kept competitive, as part of our goal to track every vehicle in Saudi Arabia." },
      integration: { title: "Seamless Software Integration", desc: "Integrates with third-party software, with no restrictions on use." },
    },
  },
  videoTelematics: {
    eyebrow: "AI Video Telematics",
    heading: "AI Dash Cameras with Video Telematics",
    paragraphs: [],
    items: {
      liveVideo: { title: "Live HD video", desc: "Real-time road and driver footage, with on-demand retrieval." },
      safety: { title: "Collision Prevention", desc: "Video evidence and audible AI alerts in the cab." },
      monitoring: { title: "Driver Monitoring", desc: "Detects drowsiness and distraction on long intercity hauls." },
      incidentReview: { title: "Cargo & Cost Savings", desc: "Recorded proof against claims and disputes." },
    },
  },
  blogs: { eyebrow: "Fleet Intelligence", heading: "Insights from the road", paragraphs: [], allArticlesLabel: "All articles" },
  faq: {
    eyebrow: "FAQ",
    heading: "Fleet Telematics FAQs",
    items: {
      "question-01": { q: "How long does installation take?", a: "Usually 30 to 60 minutes per vehicle." },
      "question-02": { q: "What can be tracked?", a: "Vehicles, machines, boats and other engine-powered assets." },
      "question-03": { q: "Do you come to me?", a: "Yes. Our team installs and configures on your site." },
      "question-04": { q: "How quickly can I see my fleet live?", a: "Immediately after setup, typically within 48 hours." },
      "question-05": { q: "Is there a driver app?", a: "Yes, for tasks, status updates, receipts, inspections and route history." },
      "question-06": { q: "Can I set my own zones and thresholds?", a: "Yes, from the web dashboard." },
      "question-07": { q: "Is there a long-term contract?", a: "No. Monthly or annual plans, with no cancellation penalty." },
      "question-08": { q: "What support is offered?", a: "Phone, email and WhatsApp, with a business-hours team and emergency coverage." },
      "question-09": { q: "Is training included?", a: "Yes, on-site, with refresher options." },
      "question-10": { q: "Does coverage span all regions of Saudi Arabia?", a: "Yes, plus cross-border tracking." },
      "question-11": { q: "What if a device is damaged or tampered with?", a: "An offline alert appears, with replacement typically within 24 hours." },
    },
  },
  finalCta: {
    eyebrow: "Get Started Today",
    heading: "Put your whole fleet on ",
    accent: "one platform.",
    paragraphs: [],
    trustItems: ["No long-term contract", "Setup within 48 hours", "Dedicated support team"],
  },
} satisfies FleetOverride;
