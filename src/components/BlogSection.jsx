import BlogCards from "./BlogCards";

// The two featured articles from the locator.ae landing page (static blog, no CMS).
const POSTS = [
  {
    day: "12",
    month: "Aug",
    category: "Fleet Management",
    readTime: "5 min read",
    title: "Fleet Tracking Software: The Smart Way to Manage Vehicles in Real-Time",
    excerpt:
      "Whether you're managing delivery vans, heavy trucks, or service vehicles, staying in control of operations is crucial. Today's fleet tracking software does far more than just show vehicle locations — it gives you full control of your mobile workforce in real-time.",
    image: "/blog/fleet-tracking.png",
    alt: "Fleet tracking software following LOCATOR trucks across the Dubai skyline on web and mobile",
    href: "/about/newsroom/blog/fleet-tracking-software-real-time-vehicle-management",
  },
  {
    day: "18",
    month: "July",
    category: "GPS Technology",
    readTime: "4 min read",
    title: "The Tracking Edge – Optimized GPS & Field Tools",
    excerpt:
      "Whether you're managing delivery fleets, service vehicles, or mobile field teams, staying in control of operations is key to success. Modern GPS tracking is no longer just about showing vehicle locations — it's about managing your entire field workflow smarter and faster.",
    image: "/blog/optimized-gps.png",
    alt: "Car tracked in real time on a mobile GPS map against the Dubai skyline",
    href: "/about/newsroom/blog/the-tracking-edge-optimized-gps-and-field-tools",
  },
];

// BlogCards adds the market prefix to the links.
/** @param {{ copy?: { label: string, heading: string } }} props */
export default function BlogSection({ copy }) {
  return <BlogCards posts={POSTS} unavailable={false} copy={copy} />;
}
