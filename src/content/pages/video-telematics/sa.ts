import type { VideoTelematicsOverride } from "./schema";

const title = "Video Telematics & AI Dashcams in Saudi Arabia | LOCATOR";
const description = "AI dash cameras and MDVR systems for fleets in Saudi Arabia. Monitor drivers, review footage and cut incident costs with LOCATOR video telematics. Book a demo.";

// Approved Saudi Arabia copy (LOCATOR Saudi Arabia Video Telematics content, 19 Dec 2026).
// Anything not set here (images, behaviour titles, buttons) comes from shared.ts.
export const saVideoTelematics = {
  seo: {
    title,
    description,
    absoluteTitle: true,
    ogTitle: title,
    ogDescription: description,
    keywords: [
      "video telematics Saudi Arabia",
      "AI dash camera Saudi Arabia",
      "fleet dashcam Saudi Arabia",
      "MDVR Saudi Arabia",
      "driver monitoring system Saudi Arabia",
      "ADAS fleet Saudi Arabia",
      "truck camera system Saudi Arabia",
      "vehicle CCTV Saudi Arabia",
      "fleet safety camera KSA",
      "driver fatigue detection Saudi Arabia",
      "cargo surveillance Saudi Arabia",
    ],
  },
  sectionOrder: ["hero", "description", "driverAlerts", "showcase", "industries", "blogs", "faq", "finalCta"],
  enabled: { video: false },
  hero: {
    label: "Video Telematics",
    heading: "AI-Powered Fleet Dash Cameras & MDVR Safety Systems",
    paragraphs: ["Real-time driver monitoring, cargo surveillance and multi-camera recording for trucks, taxis, buses and commercial fleets across Saudi Arabia."],
    primaryCta: { label: "Get a free quote" },
    secondaryCta: { label: "Get a demo" },
  },
  description: {
    paragraphs: [
      "LOCATOR provides advanced Dashboard Cameras, Multi-Camera Dash Cams and MDVR Recording Systems (Mobile Digital Video Recorders) designed specifically for fleet safety, cargo protection and commercial vehicle monitoring.",
      "These systems help Saudi businesses monitor vehicles on the road, drivers en route, cargo areas, loading operations and parking yards or vehicle depots, offering full visibility for logistics companies, transport fleets, trucks, taxis, buses and delivery vehicles.",
    ],
    emphasis: ["Dashboard Cameras", "Multi-Camera Dash Cams", "MDVR Recording Systems (Mobile Digital Video Recorders)"],
  },
  // Detected behaviour carousel: titles and photos come from shared.ts; each slide's
  // caption falls back to "AI Detection · <behaviour>".
  driverAlerts: {
    heading: "Prevent Road Incidents with ",
    accent: "AI-Powered Dashcam Alerts",
    paragraphs: [],
  },
  showcase: {
    eyebrow: "Video Telematics",
    heading: "Enhance Fleet Visibility with Video Telematics",
    paragraphs: ["Live HD video insights to monitor drivers, road conditions and on-road operations with ease."],
    subheading: "AI-Powered Fleet Dash Cameras & MDVR Safety",
    secondaryParagraphs: ["Real-time driver monitoring, cargo surveillance and multi-camera recording for trucks, taxis, buses and commercial fleets."],
    items: {
      liveVideo: {
        title: "Live HD Video",
        description: "Stream real-time HD road and driver footage to improve driver behaviour, retrieve video on demand and enforce safer driving across your fleet.",
      },
      collisionPrevention: {
        title: "Collision Prevention",
        description: "Analyse incidents with video evidence and deploy AI audible alerts to warn drivers instantly, reducing future collision risks.",
      },
      driverMonitoring: {
        title: "Operational Efficiency",
        description: "AI driver monitoring detects drowsiness and distraction (yawning, eye closure, phone use, looking away), helping managers take proactive safety actions.",
      },
      cargoProtection: {
        title: "Cost Savings",
        description: "Cut costs from accidents, insurance claims, vehicle damage and fraud disputes with undeniable recorded proof that protects your business.",
      },
    },
  },
  industries: {
    heading: "Revolutionizing Industries with AI Camera & Video Telematics",
    paragraphs: [],
    items: {
      transport: {
        title: "Transportation & Logistics",
        description: "Prevent cargo loss with AI theft detection and HD video proof, speeding claims, reducing fraud disputes and improving fleet safety across deliveries and loading hubs.",
      },
      warehouse: {
        title: "Warehouse",
        description: "Enable 24/7 AI video monitoring for forklifts and machines, preventing equipment damage, boosting operator accountability and strengthening warehouse incident reporting.",
      },
      school: {
        title: "School Districts",
        description: "Protect students and drivers with AI behaviour monitoring and stop-arm violation evidence, improving road safety, driver training and regulatory enforcement.",
      },
      waste: {
        title: "Waste Management",
        description: "Resolve complaints faster using real-time HD video and portal retrieval, improving driver coaching, service quality and customer issue resolution.",
      },
      fieldServices: {
        title: "Field Services & Recovery",
        description: "Provide premium safety assurance with AI-protected video telematics for high-value vehicle transport, validating service completion and adding customer trust through recorded proof.",
      },
    },
  },
  blogs: {
    eyebrow: "Fleet Intelligence",
    heading: "Insights from the road",
    paragraphs: [],
    allArticlesLabel: "All articles",
  },
  faq: {
    heading: "Frequently Asked Questions",
    items: {
      "question-01": {
        q: "What is ADAS and DMS?",
        a: "ADAS covers road-risk warnings such as lane departure and forward collision alerts. DMS monitors the driver for fatigue and distraction. What is available depends on the camera system.",
      },
      "question-02": {
        q: "What AI fleet dash camera options does LOCATOR offer?",
        a: "AI dash cams, multi-camera systems and MDVRs with different channel setups. Views may include front, cabin, side and rear, depending on the device.",
      },
      "question-03": {
        q: "Who should consider implementing AI dash cameras?",
        a: "Operators of trucks, taxis, buses, delivery, logistics, recovery, construction and field service fleets in Saudi Arabia.",
      },
      "question-04": {
        q: "Why are dash cameras important for commercial fleets?",
        a: "They provide footage for accident investigations, driver coaching, cargo incidents and insurance disputes, and they improve fleet visibility and accountability.",
      },
      "question-05": {
        q: "What are the advantages of LOCATOR video telematics solutions?",
        a: "Camera systems are paired with fleet monitoring, so you can review footage and driver behaviour together rather than in separate tools.",
      },
      "question-06": {
        q: "How do fleet dash camera systems work, and when is video saved?",
        a: "Recording follows the device configuration. Footage may save automatically on events such as harsh braking, collisions or driver alerts, or be triggered manually.",
      },
      "question-07": {
        q: "Can I download the recorded videos?",
        a: "Retrieval depends on the camera model and your platform setup. Footage can be requested or accessed through the portal, subject to permissions.",
      },
      "question-08": {
        q: "How can I check my dash camera footage?",
        a: "Available footage is viewable in the LOCATOR video telematics portal. Depending on the system, you can search by vehicle, date or event.",
      },
      "question-09": {
        q: "Does a dash camera drain the vehicle battery?",
        a: "Power use varies by model and installation. Some systems include voltage protection and automatic cut-off to protect the battery.",
      },
      "question-10": {
        q: "How is dash camera power managed when a vehicle is parked?",
        a: "It depends on the device and its settings. Ignition-based controls and low-voltage protection help limit consumption.",
      },
      "question-11": {
        q: "What features should I consider when choosing a fleet dash camera?",
        a: "Video quality, AI driver monitoring, ADAS, multi-camera support, night vision, GPS tagging, event recording and remote access.",
      },
      "question-12": {
        q: "How can AI dash cameras improve driver behaviour and safety?",
        a: "They detect behaviours such as drowsiness, distraction and seatbelt non-use. Alerts and recorded events let managers coach drivers on specific incidents.",
      },
      "question-13": {
        q: "What are the best practices for implementing dash cameras in fleets?",
        a: "Set clear safety goals, configure alerts, train drivers and review incidents regularly. Define your policies for video access and data privacy before rollout.",
      },
      "question-14": {
        q: "How do I check dash camera footage through the portal?",
        a: "Log in to the LOCATOR portal, filter by vehicle, date or event, then review the recordings.",
      },
      "question-15": {
        q: "Does a dash camera consume power when the vehicle is parked?",
        a: "Yes. Usage varies with parking-mode settings and the model. Power-management features reduce consumption and protect the battery.",
      },
    },
  },
  finalCta: {
    eyebrow: "",
    heading: "Put your whole fleet on ",
    accent: "one platform.",
    paragraphs: [],
    trustItems: [],
  },
} satisfies VideoTelematicsOverride;
