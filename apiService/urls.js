// API endpoints the APP uses. They are the existing SuperBae backend APIs (superbaeshop-backend);
// the APP has no backend of its own. Paths are the same ones the HOME frontend used for the app page
// (superbaeshop-new/apiService/urls.js).
//
// NEXT_PUBLIC_BASE_URL must point at the SuperBae backend, with a trailing slash, e.g.
//   http://127.0.0.1:8000/   (local superbaeshop-backend)
//   the live API URL         (set in .env.production / your host's env settings)
const baseURL = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:8000/";

if (!process.env.NEXT_PUBLIC_BASE_URL && typeof window !== "undefined") {
    // eslint-disable-next-line no-console
    console.warn("NEXT_PUBLIC_BASE_URL is not set; using " + baseURL);
}

const urls = {
    baseURL,
    // POST { name, email, platform: "ios" | "android" } -> 201 new lead / 200 repeat, { saved: true }.
    // No auth needed. Rate limited (10/hour per visitor -> 429). The backend also queues the
    // launch / iPhone-waitlist email for that address (feature_common/app_launch.py).
    appLeads: "app-leads/",
    // GET -> { app_hero: [...], me: [...], trackers: [...], journal: [...], partner: [...], wardrobe: [...], club: [...] }
    // each item: { id, section_key, label, video_url, image_url, poster_url, ordering, is_active }
    appPageMedia: "master-values/app-page-media/",
    // GET (read-only, public) -> the shop's products; the footer's Products column lists the newest
    // in-stock ones, linking to their pages on the shop site.
    products: "products/",
};

export default urls;
