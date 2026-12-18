import React, { useEffect, useState } from "react";
import clientApi from "../../apiService/clientApi";
import urls from "../../apiService/urls";
import styles from "./Footer.module.css";

// The APP site's footer: the same layout as the shop's footer (superbaeshop-new
// components/layout/Footer.js), without styled-components, Redux or the shop's router helpers.
// Legal & Policies shows only the SuperBae App's pages (the shop's E-commerce card is left out).
//
// Explore, Products and the legal pages live on the shop site, so every link goes there:
//   NEXT_PUBLIC_HOME_SITE_URL = the shop with its country, e.g. https://superbae.co/in
// Shop pages are /<country>/..., the legal pages sit at the site root (/privacy-policy).
// When it is not set, the shop links are left out and the rest of the footer still shows.
const HOME_SITE_URL = (process.env.NEXT_PUBLIC_HOME_SITE_URL || "").replace(/\/$/, "");
const HOME_ORIGIN = (() => {
    try {
        return HOME_SITE_URL ? new URL(HOME_SITE_URL).origin : "";
    } catch (e) {
        return "";
    }
})();

// Same names, ids and order as the shop footer (utils/categories.js on the shop)
const EXPLORE_LINKS = [
    { label: "Paper & Planning", path: "/product?category=1" },
    { label: "Lifestyle Treasures", path: "/product?category=2" },
    { label: "Living Spaces", path: "/product?category=3" },
    { label: "Wear Your Vibe", path: "/product?category=4" },
    { label: "Magazine", path: "/magazine" },
    { label: "SuperBae Passport", path: "/passport" },
    { label: "The Bae Wall", path: "/bae-wall" },
    { label: "Birthday Wishes", path: "/birthdays" },
    { label: "Affiliates", path: "/affiliates" },
];

// The planner (its own page), then the newest products in the store. This list only shows until
// the store has loaded, exactly like the shop footer.
const FOOTER_PRODUCT_COUNT = 6;
const FOOTER_PRODUCT_SLUGS = [
    ["lets-goal-2027-planner", "My Heart Planner 2027"],
    ["5000-sticker-book", "5000 Sticker Book"],
    ["to-do-list-floral-unruled", "To Do List - Floral"],
    ["laptop-skin-pink-waves", "Laptop Skin - Pink Waves"],
    ["orange-sun-wall-art", "Orange Sun Wall Art"],
    ["heart-crop-sweatshirt-blush-pink", "Heart Crop Sweatshirt"],
];
// The planner link is a landing page, not a product: it follows the floral cover's stock
const STOCK_SLUG = { "lets-goal-2027-planner": "my-heart-planner-2027-floral" };
// Products sold in several covers (shop utils/constants.js): the link name drops the cover
const COVER_SLUGS = new Set([
    "my-heart-planner-2027-floral", "my-heart-planner-2027-pink", "my-heart-planner-2027-beige",
    "my-heart-planner-2027-maroon", "my-heart-planner-2027-black",
    "a6-note-book", "a6-note-book-pink", "a6-note-book-maroon", "a6-note-book-black", "a6-note-book-beige",
    "a5-note-book", "a5-note-book-maroon", "a5-note-book-pink", "a5-note-book-beige", "a5-note-book-floral",
    "heart-bookmarks", "bookmarks-pink", "bookmarks-beige", "bookmarks-maroon", "bookmarks-black", "bookmarks-sunset",
]);

// slug -> in stock?, and the newest products, from the products API (read-only GET); fetched once
let stockCache = null;
let newestCache = null;
const useStore = () => {
    const [stock, setStock] = useState(stockCache);
    useEffect(() => {
        if (stockCache || !HOME_SITE_URL) return undefined;
        let cancelled = false;
        clientApi
            .get(`${urls.products}?limit=200`)
            .then((res) => {
                const list = Array.isArray(res.data) ? res.data : res.data && res.data.results;
                if (!Array.isArray(list)) return;
                // ids count up, so the highest are the newest
                newestCache = list
                    .filter((p) => p.stock_status !== false && !String(p.slug).startsWith("my-heart-planner-2027"))
                    .sort((a, b) => b.id - a.id)
                    .slice(0, FOOTER_PRODUCT_COUNT - 1)
                    .map((p) => [p.slug, COVER_SLUGS.has(p.slug) ? p.title.split(" - ")[0] : String(p.title).trim()]);
                stockCache = list.reduce((acc, p) => {
                    acc[p.slug] = p.stock_status !== false;
                    return acc;
                }, {});
                if (!cancelled) setStock(stockCache);
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, []);
    return stock;
};

const APP_LEGAL = {
    label: "SuperBae App",
    sub: "For users of the SuperBae mobile application.",
    links: [
        { label: "Privacy Policy", path: "/privacy-policy" },
        { label: "Terms & Conditions", path: "/terms-and-conditions" },
        { label: "App Support", path: "/support" },
        { label: "Delete Account", path: "/delete-account" },
    ],
};

// Font Awesome 6 Free brand icons (CC BY 4.0), the same ones the shop footer draws
const Icon = ({ box, d, size }) => (
    <svg width={size} height={size} viewBox={box} fill="currentColor" aria-hidden="true">
        <path d={d} />
    </svg>
);
const SOCIAL_LINKS = [
    ["https://www.instagram.com/thesuperbae/", "Instagram", 15, "0 0 448 512", "M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"],
    ["https://www.youtube.com/@the_superbae", "YouTube", 15, "0 0 576 512", "M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z"],
    ["https://www.linkedin.com/company/superbae/", "LinkedIn", 15, "0 0 448 512", "M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z"],
    ["https://x.com/the_superbae", "X (Twitter)", 14, "0 0 512 512", "M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z"],
    ["https://www.facebook.com/thesuperbae", "Facebook", 14, "0 0 320 512", "M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8H80z"],
    ["https://www.threads.com/@the_superbae", "Threads", 14, "0 0 448 512", "M331.5 235.7c2.2 .9 4.2 1.9 6.3 2.8c29.2 14.1 50.6 35.2 61.8 61.4c15.7 36.5 17.2 95.8-30.3 143.2c-36.2 36.2-80.3 52.5-142.6 53h-.3c-70.2-.5-124.1-24.1-160.4-70.2c-32.3-41-48.9-98.1-49.5-169.6V256v-.2C17 184.3 33.6 127.2 65.9 86.2C102.2 40.1 156.2 16.5 226.4 16h.3c70.3 .5 124.9 24 162.3 69.9c18.4 22.7 32 50 40.6 81.7l-40.4 10.8c-7.1-25.8-17.8-47.8-32.2-65.4c-29.2-35.8-73-54.2-130.5-54.6c-57 .5-100.1 18.8-128.2 54.4C72.1 146.1 58.5 194.3 58 256c.5 61.7 14.1 109.9 40.3 143.3c28 35.6 71.2 53.9 128.2 54.4c51.4-.4 85.4-12.6 113.7-40.9c32.3-32.2 31.7-71.8 21.4-95.9c-6.1-14.2-17.1-26-31.9-34.9c-3.7 26.9-11.8 48.3-24.7 64.8c-17.1 21.8-41.4 33.6-72.7 35.3c-23.6 1.3-46.3-4.4-63.9-16c-20.8-13.8-33-34.8-34.3-59.3c-2.5-48.3 35.7-83 95.2-86.4c21.1-1.2 40.9-.3 59.2 2.8c-2.4-14.8-7.3-26.6-14.6-35.2c-10-11.7-25.6-17.7-46.2-17.8H227c-16.6 0-39 4.6-53.3 26.3l-34.4-23.6c19.2-29.1 50.3-45.1 87.8-45.1h.8c62.6 .4 99.9 39.5 103.7 107.7l-.2 .2zm-156 68.8c1.3 25.1 28.4 36.8 54.6 35.3c25.6-1.4 54.6-11.4 59.5-73.2c-13.2-2.9-27.8-4.4-43.4-4.4c-4.8 0-9.6 .1-14.4 .4c-42.9 2.4-57.2 23.2-56.2 41.8l-.1 .1z"],
];

const PhoneIcon = () => (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
        <path d="M10.5 18.5h3" />
    </svg>
);

const Chevron = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m9 6 6 6-6 6" />
    </svg>
);

export default function Footer() {
    // Out-of-stock products are left out (all show until stock has loaded)
    const stock = useStore();
    const productList = stock && newestCache ? [FOOTER_PRODUCT_SLUGS[0], ...newestCache] : FOOTER_PRODUCT_SLUGS;
    const footerProducts = productList.filter(([slug]) => {
        const key = STOCK_SLUG[slug] || slug;
        return !stock || stock[key] !== false;
    });
    const footerProductRows = Math.ceil(footerProducts.length / 2); // two columns, filled top to bottom

    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.top}>
                    {/* Logo + tagline */}
                    <div className={styles.brand}>
                        <button
                            type="button"
                            className={styles.logoBtn}
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                            aria-label="Back to top"
                        >
                            <img src="/images/logo.svg" alt="SuperBae" width={100} height={100} />
                        </button>
                        <p className={styles.tagline}>Little things that make life more fun, organised &amp; beautiful.</p>
                    </div>

                    {HOME_SITE_URL && (
                        <>
                            {/* Explore (shop pages) */}
                            <div className={styles.explore}>
                                <div className={styles.title}>Explore</div>
                                <ul className={`${styles.list} ${styles.exploreGrid}`}>
                                    {EXPLORE_LINKS.map(({ label, path }) => (
                                        <li key={label}>
                                            <a href={`${HOME_SITE_URL}${path}`}>{label}</a>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Products (shop product pages) */}
                            <div className={styles.products}>
                                <div className={styles.title}>Products</div>
                                <ul
                                    className={`${styles.list} ${styles.productsGrid}`}
                                    style={{ gridTemplateRows: `repeat(${footerProductRows}, auto)` }}
                                >
                                    {footerProducts.map(([slug, title]) => (
                                        <li key={slug}>
                                            <a href={`${HOME_SITE_URL}/product/${slug}`}>{title}</a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </>
                    )}
                </div>

                {/* Legal & Policies: the SuperBae App only */}
                {HOME_ORIGIN && (
                    <section className={styles.legal} aria-labelledby="footer-legal-title">
                        <div className={styles.legalHead}>
                            <div className={styles.title} id="footer-legal-title">Legal &amp; Policies</div>
                            <p>The SuperBae App&apos;s policies and support.</p>
                        </div>
                        <div className={styles.legalGrid}>
                            <nav className={styles.legalCard} aria-labelledby="footer-legal-app">
                                <div className={styles.legalCardHead}>
                                    <span className={styles.legalIcon}><PhoneIcon /></span>
                                    <div>
                                        <p className={styles.legalLabel} id="footer-legal-app">{APP_LEGAL.label}</p>
                                        <p className={styles.legalSub}>{APP_LEGAL.sub}</p>
                                    </div>
                                </div>
                                <ul className={styles.legalLinks}>
                                    {APP_LEGAL.links.map(({ label, path }) => (
                                        <li key={label}>
                                            <a
                                                className={styles.legalLink}
                                                href={`${HOME_ORIGIN}${path}`}
                                                aria-label={`${APP_LEGAL.label} ${label}`}
                                            >
                                                <span>{label}</span>
                                                <Chevron />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        </div>
                    </section>
                )}

                {/* Email + social icons */}
                <div className={styles.contact}>
                    <a className={styles.email} href="mailto:hey@superbae.co">hey@superbae.co</a>
                    <div className={styles.social}>
                        {SOCIAL_LINKS.map(([href, label, size, box, d]) => (
                            <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                                <Icon box={box} d={d} size={size} />
                            </a>
                        ))}
                    </div>
                </div>

                <div className={styles.bottom}>
                    Copyright © {new Date().getFullYear()} SuperBae. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
