import React from "react";
import Head from "next/head";
// Same global styles, in the same order, as the HOME site (superbaeshop-new/pages/_app.js),
// so the app page sections render exactly as they did there. Shop-only stylesheets are left out.
import "../css/font.css";
import "../css/theme.css";
import "../css/ui.css";
import "../css/tailwind.css";
import "../css/scroll.css";
import "bootstrap/dist/css/bootstrap.min.css";
// The HOME site's styled-components GlobalStyle, as plain CSS
import "../css/global.css";

export default function SuperBaeApp({ Component, pageProps }) {
    return (
        <>
            <Head>
                <meta httpEquiv="x-ua-compatible" content="ie=edge" />
                <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
                <link rel="icon" href="/favicon.ico" />
            </Head>
            <Component {...pageProps} />
        </>
    );
}
