import React, { useEffect, useRef, useState } from 'react';
import styles from './MeSection.module.css';
import useAppPageMedia from './useAppPageMedia';

const HEADING = 'The Superbae Me Space';
const INTRO = 'Everything that’s just for you, in one place.';
const BANNER = {
    heading: 'Made just for you',
    text: 'Private. Personal. Yours.',
};

// Card artwork from public/images/me, cropped to the card's shape (476×506) on transparent
// backgrounds so the glass shows through. Each image covers its whole card.
const CARDS = [
    { title: '', image: '/images/me/daily-updates.webp', href: '#' },
    { title: ' ', image: '/images/me/about-me.webp', href: '#' },
    { title: ' ', image: '/images/me/life-timeline.webp', href: '#' },
    { title: 'My circle', image: '/images/me/my-circle.png', href: '#' },
    { title: ' ', image: '/images/me/bucketlist.webp', href: '#' },
    { title: 'Life score', image: '/images/me/life-score.webp', href: '#' },
];

// Conveyor timing: the belt rests for HOLD_MS, then moves one card left over MOVE_MS
const HOLD_MS = 1800;
const MOVE_MS = 1100;

// Hide artwork that fails to load so the glass card still shows its title
const hideBroken = (e) => {
    e.currentTarget.style.display = 'none';
};

export default function MeSection({ marker }) {
    const media = useAppPageMedia();
    const meItems = media.me || [];
    const meBannerImage = meItems.find((m) => m.image_url)?.image_url || null;

    // Cards in belt order: the first five sit on the belt, the last waits off-screen.
    // Each step slides the track one slot left, then the first card is moved to the back.
    const [order, setOrder] = useState(CARDS);
    const [moving, setMoving] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [visible, setVisible] = useState(false);
    const [reduced, setReduced] = useState(false);
    const suiteRef = useRef(null);

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => setReduced(mq.matches);
        sync();
        mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
        return () => (mq.removeEventListener ? mq.removeEventListener('change', sync) : mq.removeListener(sync));
    }, []);

    // Only run the belt while the section is on screen
    useEffect(() => {
        const el = suiteRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setVisible(true);
            return undefined;
        }
        const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    // Rest → move one slot → put the first card at the back → rest ...
    // A move that has started always finishes, so the belt never stops half way.
    const paused = hovered || !visible || reduced;
    useEffect(() => {
        if (paused && !moving) return undefined;
        const t = setTimeout(() => {
            if (moving) {
                setOrder((o) => [...o.slice(1), o[0]]);
                setMoving(false);
            } else {
                setMoving(true);
            }
        }, moving ? MOVE_MS : HOLD_MS);
        return () => clearTimeout(t);
    }, [moving, paused]);

    return (
        <section className={styles.section} id="me">
            <div className={styles.panel}>
                <div
                    className={styles.photo}
                    aria-hidden="true"
                    style={meBannerImage ? { backgroundImage: `url('${meBannerImage}')` } : undefined}
                />

                <div className={styles.head}>
                    {marker}
                    <h2 className={styles.title}>{HEADING}</h2>
                    <p className={styles.intro}>{INTRO}</p>
                </div>

                <div
                    className={`${styles.suite} ${moving ? styles.moving : ''}`}
                    style={{ '--me-move': `${MOVE_MS}ms` }}
                    ref={suiteRef}
                >
                    <div
                        className={styles.viewport}
                        onMouseEnter={() => setHovered(true)}
                        onMouseLeave={() => setHovered(false)}
                    >
                        <div className={styles.track}>
                            {order.map((card, i) => {
                                // The last card waits off-screen to the right until the belt brings it in
                                const waiting = i === order.length - 1;
                                return (
                                    // Keyed by image: titles can repeat (or be blank), and duplicate keys scramble the belt
                                    <div key={card.image} className={styles.slot} aria-hidden={waiting || undefined}>
                                        <div className={styles.cardCol}>
                                            <a href={card.href} className={styles.card} tabIndex={waiting ? -1 : undefined}>
                                                <img
                                                    className={styles.cardImg}
                                                    src={card.image}
                                                    alt=""
                                                    loading="lazy"
                                                    decoding="async"
                                                    onError={hideBroken}
                                                />
                                                <span className={styles.cardTitle}>{card.title}</span>
                                            </a>
                                            {/* Dashed wires hidden for now; uncomment to bring them back */}
                                            {/* <span className={styles.connector} aria-hidden="true" /> */}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className={styles.banner}>
                        <h2 className={styles.bannerHeading}>{BANNER.heading}</h2>
                        <p className={styles.bannerText}>{BANNER.text}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
