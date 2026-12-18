import React from "react";
import AppLayout from "../components/layout/AppLayout";
import SEO from "../components/common/SEO";
// Migrated from superbaeshop-new/pages/[country]/app.js. Statically imported: this route renders
// nothing but AppPageSections, so splitting it into its own chunk only cost a blank frame.
import AppPageSections from "../components/app-page/AppPageSections";

export default function AppPage() {
    return (
        <AppLayout>
            <SEO
                title="The SuperBae App | Plan, Journal & Shop"
                description="Bring planning and creativity into your everyday with the SuperBae app. Explore planners, journaling features, community moments and more."
                keywords="SuperBae app, planning app, journaling app, planner app India, creative community"
                canonical="/"
            />
            <AppPageSections />
        </AppLayout>
    );
}
