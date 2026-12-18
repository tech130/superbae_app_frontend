import React, { useEffect, useRef, useState } from 'react';
import { scrollToY } from './smoothScroll';
import styles from './FeatureNav.module.css';

// Sticky "tour" bar under the hero: shows every feature section, highlights the one in view,
// and jumps between them. `items` come from AppPageSections so the order lives in one place.
// APP site: this bar is the page header, so it stays on screen all the way down (it used to slide
// away over pricing and download). Over those two sections no feature is highlighted.
const END_ID = 'download';
const CLOSING_IDS = ['pricing', END_ID];

// A feature starts at its SectionMarker when there is one, otherwise at the section itself
const startOf = (id) => document.querySelector(`[data-feature-start="${id}"]`) || document.getElementById(id);

export default function FeatureNav({ items }) {
    const [active, setActive] = useState(items[0] && items[0].id);
    const navRef = useRef(null);
    const listRef = useRef(null);
    const pillRef = useRef(null);

    // Highlight the section (or its marker) that crosses the upper third of the screen
    useEffect(() => {
        const ids = [...items.map((it) => it.id), ...CLOSING_IDS];
        const sections = [...ids.map((id) => document.getElementById(id)), ...ids.map((id) => startOf(id))].filter(Boolean);
        if (!sections.length || !('IntersectionObserver' in window)) return;
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.dataset.featureStart || e.target.id); });
            },
            { rootMargin: '-30% 0px -65% 0px' }
        );
        sections.forEach((s) => io.observe(s));
        return () => io.disconnect();
    }, [items]);

    // Slide the raised tile under the active item, and keep it visible when the bar
    // scrolls sideways on phones
    useEffect(() => {
        const list = listRef.current;
        const pill = pillRef.current;
        const place = () => {
            const el = list && list.querySelector(`[data-id="${active}"]`);
            if (!pill) return;
            if (!el) {
                // Over pricing / download: no feature is active, so the raised tile fades out
                pill.style.opacity = '0';
                return;
            }
            pill.style.width = `${el.offsetWidth}px`;
            pill.style.transform = `translateX(${el.offsetLeft}px)`;
            pill.style.opacity = '1';
        };
        place();
        const el = list && list.querySelector(`[data-id="${active}"]`);
        if (el && list.scrollWidth > list.clientWidth) {
            list.scrollTo({ left: el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
        }
        // Labels change width once the web font loads, and on resize
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
        window.addEventListener('resize', place);
        return () => window.removeEventListener('resize', place);
    }, [active]);

    const go = (e, id) => {
        const target = startOf(id);
        if (!target) return;
        e.preventDefault();
        const offset = navRef.current ? navRef.current.offsetHeight + 12 : 0;
        scrollToY(target.getBoundingClientRect().top + window.scrollY - offset);
    };

    return (
        <nav className={styles.nav} ref={navRef} aria-label="App features">
            <div className={styles.bar}>
                <span className={styles.label}>Explore the app</span>
                <ul className={styles.list} ref={listRef}>
                    <li className={styles.pill} ref={pillRef} aria-hidden="true" />
                    {items.map((it, i) => (
                        <li key={it.id}>
                            <a
                                href={`#${it.id}`}
                                data-id={it.id}
                                className={`${styles.link} ${active === it.id ? styles.on : ''}`}
                                aria-current={active === it.id ? 'true' : undefined}
                                onClick={(e) => go(e, it.id)}
                            >
                                <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                                {it.label}
                            </a>
                        </li>
                    ))}
                </ul>
                <a className={styles.cta} href={`#${END_ID}`} onClick={(e) => go(e, END_ID)}>
                    Get the app
                </a>
            </div>
        </nav>
    );
}
