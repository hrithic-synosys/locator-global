import type { VideoTelematicsOverride } from "./schema";

const title = "Video Telematics & AI Dashcams in Saudi Arabia | LOCATOR";
const description = "AI dash cameras and MDVR systems for fleets in Saudi Arabia. Monitor drivers, review footage and cut incident costs with LOCATOR video telematics. Book a demo.";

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
    heading: "AI-Powered Fleet Dash Cameras & MDVR Safety Systems in Saudi Arabia",
    paragraphs: ["Real-time driver monitoring, cargo surveillance and multi-camera recording for trucks, taxis, buses and commercial fleets across Saudi Arabia."],
    primaryCta: { label: "Get a Free Quote" },
    secondaryCta: { label: "Get a Demo" },
  },
  description: {
    paragraphs: [
      "LOCATOR supplies AI dash cams, multi-camera systems and MDVRs that improve safety, driver monitoring and vehicle security for fleets operating in the Kingdom.",
      "They give you visibility into drivers, road activity and cargo areas across transport, logistics and delivery businesses, on city routes and long intercity runs alike.",
    ],
    emphasis: ["AI dash cams", "multi-camera systems and MDVRs"],
  },
  driverAlerts: {
    paragraphs: ["The AI cameras watch for risky driving as it happens and alert the driver in the cab, so habits are corrected on the road rather than discussed weeks later."],
    detectionLabel: "Detected behaviour",
    items: {
      yawning: { title: "Frequent yawning" },
      seatbelt: { title: "Not wearing a seatbelt" },
      smoking: { title: "Smoking in the cabin" },
      nodding: { title: "Nodding off" },
      "droopy-eyes": { title: "Droopy eyes" },
      talking: { title: "Talking and distraction" },
      phoneUse: { title: "Texting on a phone" },
      "looking-away": { title: "Looking away" },
    },
  },
  showcase: {
    paragraphs: ["Video insights help Saudi fleet managers monitor drivers, road conditions and vehicles. Use what you see to improve awareness, review incidents properly and make operational decisions on evidence."],
    secondaryParagraphs: ["Camera systems paired with fleet monitoring, so footage and driver behaviour sit alongside the trip data they belong to."],
    cta: { label: "Book a Live Demo", href: "/get-a-free-demo" },
    items: {
      liveVideo: { description: "Live feeds and stored recordings for reviewing driving conditions and vehicle activity." },
      collisionPrevention: { description: "Driver alerts and video evidence help identify risky driving and support safer habits." },
      driverMonitoring: { description: "AI camera features flag fatigue and distraction, supporting driver coaching and fleet management." },
      cargoProtection: { description: "Footage helps review accidents, damage and disputes, reducing operational risk and the costs that follow." },
    },
  },
  industries: {
    heading: "Smarter Video Telematics for Different Industries",
    items: {
      transport: { description: "Monitor commercial vehicles and road activity on Saudi routes, with video evidence for incident and cargo reviews." },
      warehouse: { description: "Monitor compatible vehicles and equipment inside warehouses and distribution centres to improve visibility and support investigations." },
      school: { title: "School Transportation", description: "Driver monitoring and camera footage to improve awareness and safety on school transport routes." },
      waste: { description: "Review recorded footage to investigate complaints, assess incidents and support service accountability with municipalities." },
      fieldServices: { description: "Video telematics for service vehicles, helping you review vehicle activity, incidents and service events." },
    },
  },
  blogs: {
    eyebrow: "Fleet Intelligence",
    heading: "Insights from the Road",
    paragraphs: ["Articles on fleet safety, video telematics and running vehicles across the Gulf."],
    allArticlesLabel: "All Articles",
  },
  faq: {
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
    heading: "Put Your Whole Fleet on One Platform",
    accent: "",
    paragraphs: ["LOCATOR video telematics improves safety, driver monitoring and day-to-day visibility. Talk to the team and we will match the right cameras and monitoring setup to your fleet in Saudi Arabia."],
    primaryCta: { label: "Get a Quote" },
    secondaryCta: { label: "Contact our team", href: "/contact" },
    trustItems: [],
  },
} satisfies VideoTelematicsOverride;
