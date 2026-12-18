import Head from "next/head";

const SITE_NAME = "SuperBae";
const DEFAULT_TITLE = "SuperBae | Planners, Journals, Notebooks & Stickers Online";
const DEFAULT_DESCRIPTION =
    "Shop planners, notebooks, journals, sticker books, to-do lists and creative stationery at SuperBae. Discover products for planning, journaling, organizing and everyday creativity.";
// Public site URL for canonical / Open Graph links (set NEXT_PUBLIC_SITE_URL for the APP domain)
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

// JSON-LD goes inside a <script>, where a raw "<" can end the tag early and the line/paragraph
// separators U+2028 and U+2029 are not legal in a JavaScript string. One product name from the
// API carries one in its name, so this is not hypothetical.
const ld = (schema) =>
    JSON.stringify(schema)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");

const SEO = ({
    title,
    description,
    keywords,
    canonical,
    ogImage,
    ogType = "website",
    product,
    breadcrumbs,
    noIndex = false,
}) => {
    const metaTitle = title || DEFAULT_TITLE;
    const metaDescription = description || DEFAULT_DESCRIPTION;
    const metaImage = ogImage || `${SITE_URL}/images/og-superbae.jpg`;
    const canonicalUrl = canonical ? `${SITE_URL}${canonical}` : null;

    // Build Product schema if product data provided
    const productSchema =
        product && product.title
            ? {
                  "@context": "https://schema.org/",
                  "@type": "Product",
                  name: product.title,
                  image: product.thumbnail_image || metaImage,
                  description: product.short_descriptions || metaDescription,
                  sku: product.sku || "",
                  brand: { "@type": "Brand", name: SITE_NAME },
                  offers: product.price
                      ? {
                            "@type": "Offer",
                            priceCurrency: "INR",
                            price: product.price,
                            availability: product.stock_status !== false
                                ? "https://schema.org/InStock"
                                : "https://schema.org/OutOfStock",
                            url: canonicalUrl || SITE_URL,
                        }
                      : undefined,
              }
            : null;

    // Organization schema (always present)
    const orgSchema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "SuperBae",
        url: SITE_URL,
        logo: `${SITE_URL}/images/superbae-logo.png`,
        sameAs: ["https://www.instagram.com/superbae.shop"],
    };

    // WebSite schema (always present)
    const websiteSchema = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "SuperBae",
        // the names people actually search for, so the brand resolves to this site
        alternateName: [
            "Super Bae",
            "SuperBae App",
            "SuperBae Lifestyle App",
            "Super Bae App",
            "SuperBae Women's App",
            "SuperBae Women",
            "SuperBae Personal Lifestyle",
            "SuperBae Journal",
            "SuperBae Wellness",
            "SuperBae Goals",
            "SuperBae Community",
            "SuperBae Partner App",
            "SuperBae India",
            "SuperBae Official",
            "SuperBae Shop",
            "SuperBae Online Shop",
            "SuperBae Online Store",
            "SuperBae E-commerce",
            "SuperBae Shopping",
            "SuperBae Fashion Store",
            "SuperBae Beauty Store",
            "SuperBae Women's Fashion",
            "SuperBae Clothing Store",
            "SuperBae Apparel",
            "SuperBae Fashion and Beauty",
            "SuperBae Lifestyle Store",
            "SuperBae Beauty and Fashion",
            "SuperBae Women's Shopping",
            "SuperBae Online Shopping India",
            "SuperBae Fashion and Lifestyle",
            "SuperBae Products",
        ],
        url: SITE_URL,
        potentialAction: {
            "@type": "SearchAction",
            target: `${SITE_URL}/in/product?search={search_term_string}`,
            "query-input": "required name=search_term_string",
        },
    };

    // Breadcrumb trail, so search results can show "superbae.co > Shop > Stationery" instead of
    // a bare URL. Expects [{ name, path }] in order, outermost first.
    const breadcrumbSchema =
        breadcrumbs && breadcrumbs.length
            ? {
                  "@context": "https://schema.org",
                  "@type": "BreadcrumbList",
                  itemListElement: breadcrumbs.map((crumb, index) => ({
                      "@type": "ListItem",
                      position: index + 1,
                      name: crumb.name,
                      item: `${SITE_URL}${crumb.path}`,
                  })),
              }
            : null;

    return (
        <Head>
            <title>{metaTitle}</title>
            <meta name="description" content={metaDescription} />
            {keywords && <meta name="keywords" content={keywords} />}
            {noIndex && <meta name="robots" content="noindex, nofollow" />}
            {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

            {/* Open Graph */}
            <meta property="og:title" content={metaTitle} />
            <meta property="og:description" content={metaDescription} />
            <meta property="og:image" content={metaImage} />
            <meta property="og:type" content={ogType} />
            <meta property="og:site_name" content={SITE_NAME} />
            {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}

            {/* Twitter Card */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={metaTitle} />
            <meta name="twitter:description" content={metaDescription} />
            <meta name="twitter:image" content={metaImage} />

            {/* Structured Data */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: ld(orgSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: ld(websiteSchema) }}
            />
            {breadcrumbSchema && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: ld(breadcrumbSchema) }}
                />
            )}
            {productSchema && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: ld(productSchema) }}
                />
            )}
        </Head>
    );
};

export default SEO;
