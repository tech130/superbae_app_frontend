import React, { useEffect, useMemo, useRef, useState } from 'react';
import styles from './ClubSection.module.css';
import useAppPageMedia from './useAppPageMedia';

// Club: the social side of the app, laid out like miralife.app's "Six Dimensions" section:
// centred heading, then the phone on the left and a carousel of cards on the right. Moving the
// cards (arrows, swipe or a click on a card) swaps the phone to that card's screen.
// Screens are renders of the Club designs in Figma (SuperBae App UI → Club), in public/images/club.
// TODO: replace placeholder copy with the final Club content
const HEADING = { accent: 'Four ways', rest: 'to find your people' };
const INTRO = {
    lead: 'Club is the social side of Superbae.',
    text: 'Join hives around what you love, share your stories, meet up at hangouts and join the conversation in your forums.',
};

const CARDS = [
    {
        key: 'feed',
        icon: '\u{1F3E0}',
        title: 'Feed. Everything your clubs share.',
        lines: [
            'Stories, photos, events and trips from every club you’re in, in one place.',
            'Post as yourself or stay anonymous, and tag the club so the right people see it.',
        ],
        screen: '/images/club/home.webp',
        tint: 'var(--sb-lilac)',
    },
    {
        key: 'hives',
        icon: '\u{1F41D}',
        title: 'Hives. Your people, by interest.',
        lines: [
            'Makeup, fitness, music, art, travel, food and more.',
            'Join a hive, follow its forums and discover new ones as you go.',
        ],
        screen: '/images/club/communities.webp',
        tint: 'var(--sb-butter)',
    },
    {
        key: 'hangouts',
        icon: '\u{1F3DF}',
        title: 'Hangouts. Plans that leave the screen.',
        lines: [
            'Find music nights, food fests and yoga sessions near you.',
            'Reserve a spot, filter by week or month and keep your tickets in one place.',
        ],
        screen: '/images/club/hangouts.webp',
        tint: 'var(--sb-mint)',
    },
    {
        key: 'forum',
        icon: '\u{1F4AC}',
        title: 'Forums. Find your people and join in.',
        lines: [
            'Share the moments, questions and ideas that matter to your hive.',
            'Post as yourself or anonymously, and keep the conversation going.',
        ],
        screen: '/images/club/forum.png',
        tint: 'var(--sb-blush)',
    },
];

const Chevron = ({ flip }) => (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true" style={flip ? { transform: 'rotate(180deg)' } : undefined}>
        <path d="M14.7 6.7a1 1 0 0 1 0 1.4L10.8 12l3.9 3.9a1 1 0 1 1-1.4 1.4l-4.6-4.6a1 1 0 0 1 0-1.4l4.6-4.6a1 1 0 0 1 1.4 0Z" fill="currentColor" />
    </svg>
);

export default function ClubSection({ marker }) {
    const media = useAppPageMedia();
    const clubItems = (media.club || []).filter((m) => m.image_url);
    const cards = useMemo(() => CARDS.map((c, i) => ({
        ...c,
        screen: clubItems[i]?.image_url || c.screen,
    })), [clubItems]);

    const [active, setActive] = useState(0);
    const [shown, setShown] = useState(false);
    const [inView, setInView] = useState(false);
    const [hovering, setHovering] = useState(false);
    const [still, setStill] = useState(false);
    const sectionRef = useRef(null);
    const dragRef = useRef(null);
    const screenRef = useRef(null);
    const last = cards.length - 1;
    const go = (i) => setActive(Math.min(Math.max(i, 0), last));

    useEffect(() => {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStill(true);
    }, []);

    // Autoscroll only while the section is on screen
    useEffect(() => {
        const el = sectionRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setInView(true);
            return undefined;
        }
        const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    // Keep automatic screen scrolling active only while the section is visible and not hovered.
    const running = inView && !hovering && !still;

    // Scroll the active screen inside the phone preview, then advance when it reaches the bottom.
    useEffect(() => {
        const screen = screenRef.current;
        if (!screen || !running) return undefined;

        screen.scrollTop = 0;
        let frame;
        let pause;
        let previousTime;
        const scroll = (time) => {
            const image = screen.querySelector('img');
            if (image && !image.complete) {
                frame = requestAnimationFrame(scroll);
                return;
            }

            if (previousTime !== undefined) {
                screen.scrollTop += (time - previousTime) * 0.035;
            }
            previousTime = time;

            if (screen.scrollTop + screen.clientHeight >= screen.scrollHeight - 1) {
                pause = setTimeout(() => {
                    setActive((a) => (a >= last ? 0 : a + 1));
                }, 1800);
                return;
            }
            frame = requestAnimationFrame(scroll);
        };

        frame = requestAnimationFrame(scroll);
        return () => {
            cancelAnimationFrame(frame);
            clearTimeout(pause);
        };
    }, [active, running, last]);

    // Fade the parts up the first time the section reaches the screen
    useEffect(() => {
        const el = sectionRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setShown(true);
            return undefined;
        }
        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setShown(true);
                io.disconnect();
            }
        }, { threshold: 0.2 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    // Swipe the cards on touch screens (and drag with a mouse)
    const onPointerDown = (e) => { dragRef.current = { x: e.clientX }; };
    const onPointerUp = (e) => {
        if (!dragRef.current) return;
        const dx = e.clientX - dragRef.current.x;
        dragRef.current = null;
        if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
    };

    return (
        <section className={`${styles.section} ${shown ? styles.shown : ''}`} id="club" ref={sectionRef}>
            <div className={styles.panel}>
                <div className={`${styles.head} ${styles.reveal}`}>
                    {marker}
                    <h2 className={styles.title}>
                        <span className={styles.accent}>{HEADING.accent}</span> {HEADING.rest}
                    </h2>
                    <p className={styles.intro}>
                        <strong>{INTRO.lead}</strong> {INTRO.text}
                    </p>
                </div>

                <div className={styles.body}>
                    {/* Phone: shows the active card's screen */}
                    <div className={`${styles.phoneCol} ${styles.reveal}`} aria-hidden="true">
                        <div className={styles.phone}>
                            <div className={styles.screen}>
                                {cards.map((c, i) => (
                                    <div
                                        key={c.key}
                                        ref={i === active ? screenRef : undefined}
                                        className={`${styles.shot} ${styles.shotScrollable} ${i === active ? styles.shotOn : ''} ${i < active ? styles.shotPast : ''}`}
                                    >
                                        <img src={c.screen} alt="" loading="lazy" draggable={false} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Cards carousel */}
                    <div
                        className={`${styles.cardsCol} ${styles.reveal}`}
                        onMouseEnter={() => setHovering(true)}
                        onMouseLeave={() => setHovering(false)}
                    >
                        <div
                            className={styles.viewport}
                            role="region"
                            aria-roledescription="carousel"
                            aria-label="Club features"
                            onPointerDown={onPointerDown}
                            onPointerUp={onPointerUp}
                            onPointerCancel={() => { dragRef.current = null; }}
                        >
                            <div className={styles.track} style={{ '--i': active }}>
                                {cards.map((c, i) => (
                                    <article
                                        key={c.key}
                                        className={`${styles.card} ${i === active ? styles.cardOn : ''}`}
                                        style={{ '--tint': c.tint }}
                                        role="group"
                                        aria-roledescription="slide"
                                        aria-label={`${i + 1} / ${cards.length}`}
                                        onClick={() => go(i)}
                                    >
                                        <span className={styles.icon} aria-hidden="true">{c.icon}</span>
                                        <h3 className={styles.cardTitle}>{c.title}</h3>
                                        {c.lines.map((l) => <p key={l} className={styles.cardText}>{l}</p>)}
                                    </article>
                                ))}
                            </div>
                        </div>

                        <div className={styles.controls}>
                            <span className={styles.count} aria-live="polite">
                                <b>{String(active + 1).padStart(2, '0')}</b> / {String(cards.length).padStart(2, '0')}
                            </span>
                            <button type="button" className={styles.btn} aria-label="Previous" disabled={active === 0} onClick={() => go(active - 1)}>
                                <Chevron />
                            </button>
                            <button type="button" className={styles.btn} aria-label="Next" disabled={active === last} onClick={() => go(active + 1)}>
                                <Chevron flip />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}


