import React from "react";
import Footer from "./Footer";

// The APP site's own frame. The "Explore the app" feature bar in AppPageSections is the page
// header; the footer is the shop footer's layout with only the App's legal pages (Footer.js).
// (On the shop site this page sat inside the shop Layout, with cart, wishlist and sign-in, which
// all need the shop's store and APIs.)
//
// No <main> here: the page puts its header bar and <main> side by side (AppPageSections). A sticky
// bar only sticks inside its parent, so the header must sit beside the footer, not inside a <main>
// that ends before it, or it slides away at the bottom of the page.
export default function AppLayout({ children }) {
    return (
        <>
            {children}
            <Footer />
        </>
    );
}
