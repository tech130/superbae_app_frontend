import React from 'react';
import AppHero from '../hero/AppHero';
import FeatureNav from './FeatureNav';
import SectionMarker from './SectionMarker';
import { useSmoothScroll } from './smoothScroll';
import MeSection from './MeSection';
import TrackerSection from './TrackerSection';
import JournalSection from './JournalSection';
import PartnerSection from './PartnerSection';
import WardrobeSection from './WardrobeSection';
import ClubSection from './ClubSection';
import PricingSection from './PricingSection';
import DownloadSection from './DownloadSection';
import StickyCta from './StickyCta';

// The app page tour, in one place so /[country]/app and the home page's app mode match.
// Order: hook → personal overview → daily habits → writing → together (dark break) → style → community → pricing → download.
// Backgrounds alternate dark / white / white / grey / dark / grey / dark so it never feels flat.
// `title` is the feature label each section shows above its own heading ("02 — Trackers");
// `dark` for a dark section, `center` when that section's heading is centred.
const TOUR = [
    {
        id: 'me',
        label: 'Me',
        title: 'Me Space',
        dark: true,
        center: true,
        Component: MeSection,
    },
    {
        id: 'trackers',
        label: 'Trackers',
        title: 'Trackers',
        center: true,
        Component: TrackerSection,
    },
    {
        id: 'journal',
        label: 'Journal',
        title: 'Journal',
        Component: JournalSection,
    },
    {
        id: 'partner',
        label: 'Partner',
        title: 'Partner',
        dark: true,
        Component: PartnerSection,
    },
    {
        id: 'wardrobe',
        label: 'Wardrobe',
        title: 'Wardrobe',
        Component: WardrobeSection,
    },
    {
        id: 'club',
        label: 'Club',
        title: 'Club',
        Component: ClubSection,
    },
];

const NAV_ITEMS = TOUR.map(({ id, label }) => ({ id, label }));

export default function AppPageSections() {
    useSmoothScroll();

    return (
        <>
            {/* APP site: the feature bar is the page header (it was under the hero on the shop site).
                It sits outside <main>, beside the footer, so it stays stuck to the end of the page. */}
            <FeatureNav items={NAV_ITEMS} />
            <main>
                <AppHero />
                {TOUR.map(({ id, title, dark, center, Component }, i) => (
                    <Component
                        key={id}
                        marker={<SectionMarker id={id} index={i} title={title} dark={dark} center={center} />}
                    />
                ))}
                <PricingSection />
                <DownloadSection />
            </main>
            <StickyCta />
        </>
    );
}
