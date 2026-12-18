import React, { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './PartnerSection.module.css';
import useAppPageMedia from './useAppPageMedia';

if (typeof window !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
}

// Partner section, following the design file: couple photo full-bleed, heading top left, linked
// avatars, then glass cards whose art is layered from the app's own UI pieces (public/images/partner/web).
const ART = '/images/partner/web';
const BG_IMAGE = `/images/partner/banner.png`;
const AVATARS = [`/images/partner/11.png`, `/images/partner/22.png`];
const CTA_URL = '#';
const HEADING = ['Your Love Story,', 'Closer Than Ever.'];
const INTRO =
    'Stay connected through shared journeys, love notes, wellness updates, and exciting plans together. All in one special space for two.';

// Each card's art is a stack of layers, placed in % of the art area (x, y, w) with a tilt (r).
// On scroll-in they fly in one after another; then they float, and spread a little on hover (hx, hy).
const CARDS = [
    {
        title: 'Share your journey',
        href: '#',
        layers: [
            { src: 'journey.webp', x: 6, y: 6, w: 74, r: -9, hx: -4, hy: -6 },
            { src: 'chip-celebrations.webp', x: 60, y: -2, w: 34, r: -10, hx: 6, hy: -10 },
            { src: 'chip-milestones.webp', x: 66, y: 58, w: 32, r: -6, hx: 8, hy: 4 },
        ],
    },
    {
        title: 'Notes, Journals & Little Love Stories.',
        href: '#',
        layers: [
            { src: 'note-partner.webp', x: 14, y: 20, w: 84, r: 2, hx: 6, hy: -8 },
            { src: 'note-you.webp', x: 2, y: 40, w: 92, r: -1, hx: -4, hy: 2 },
            { src: 'voice-wave.webp', x: 50, y: -2, w: 46, r: 4, hx: 8, hy: -8 },
            { src: 'emoji-party.webp', x: 6, y: 16, w: 10, r: -8, hx: -6, hy: -8 },
            { src: 'emoji-pleading.webp', x: 30, y: 6, w: 7, r: 6, hx: 0, hy: -10 },
        ],
    },
    {
        title: 'Share periods and intimacy status',
        href: '#',
        layers: [
            { src: 'intimacy-card.webp', x: 32, y: -2, w: 64, r: 4, hx: 8, hy: -8 },
            { src: 'period-card.webp', x: 4, y: 24, w: 64, r: -4, hx: -6, hy: 0 },
        ],
    },
    {
        title: 'Plan your bucket list & dates',
        href: '#',
        layers: [
            { src: 'date-beach.webp', x: 12, y: 8, w: 84, r: 2, hx: 6, hy: -8 },
            { src: 'date-surprise.webp', x: 8, y: 34, w: 84, r: -1, hx: -4, hy: -4 },
            { src: 'date-sunset.webp', x: 2, y: 56, w: 92, r: 1, hx: 0, hy: 2 },
            { src: 'icon-popcorn.webp', x: 0, y: -4, w: 13, r: -10, hx: -6, hy: -8 },
            { src: 'chip-travel.webp', x: 74, y: -6, w: 22, r: 14, hx: 8, hy: -6 },
        ],
    },
];

const perViewFor = (w) => (w >= 1200 ? 4 : w >= 991 ? 3 : w >= 567 ? 2 : 1);

const ArrowIcon = () => (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M12 11.3135L20.6867 11.3135M20.6867 11.3135V20.0001M20.6867 11.3135L11 21.0002" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
);

const CardArt = ({ layers }) => (
    <div className={styles.art} aria-hidden="true">
        {layers.map((l, i) => (
            <span
                key={l.src}
                className={styles.layer}
                style={{
                    left: `${l.x}%`,
                    top: `${l.y}%`,
                    width: `${l.w}%`,
                    '--r': `${l.r}deg`,
                    '--hx': `${l.hx}px`,
                    '--hy': `${l.hy}px`,
                    '--d': `${i * 90}ms`,
                    '--float': `${3.2 + (i % 3) * 0.7}s`,
                    zIndex: i + 1,
                }}
            >
                <img src={`${ART}/${l.src}`} alt="" loading="lazy" draggable={false} />
            </span>
        ))}
    </div>
);

export default function PartnerSection({ marker }) {
    const media = useAppPageMedia();
    const partnerItems = media.partner || [];
    const partnerBg = partnerItems.find((m) => m.image_url)?.image_url || BG_IMAGE;

    const sectionRef = useRef(null);
    const pillRef = useRef(null);
    const movingRef = useRef(null);
    const linkRef = useRef(null);
    const sliderRef = useRef(null);
    const dragRef = useRef(null);
    const cardsRef = useRef(null);
    const [index, setIndex] = useState(0);
    const [perView, setPerView] = useState(4);
    const [dragX, setDragX] = useState(0);
    const [cardsIn, setCardsIn] = useState(false);

    const maxIndex = Math.max(CARDS.length - perView, 0);
    const go = useCallback((i) => setIndex(Math.min(Math.max(i, 0), maxIndex)), [maxIndex]);

    useEffect(() => {
        const onResize = () => setPerView(perViewFor(window.innerWidth));
        onResize();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    // Keep the index in range when the number of visible cards changes
    useEffect(() => {
        setIndex((i) => Math.min(i, maxIndex));
    }, [maxIndex]);

    // Card art flies in the first time the cards scroll into view
    useEffect(() => {
        const el = cardsRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setCardsIn(true);
            return undefined;
        }
        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setCardsIn(true);
                io.disconnect();
            }
        }, { threshold: 0.25 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    // Avatars: the second one slides out of the first while the section scrolls in (scrubbed),
    // then the pill wobbles into place and the link icon pops in
    useEffect(() => {
        const section = sectionRef.current;
        const pill = pillRef.current;
        const moving = movingRef.current;
        const link = linkRef.current;
        if (!section || !pill || !moving || !link) return undefined;

        const ctx = gsap.context(() => {
            const avatarWidth = moving.offsetWidth;
            const naturalWidth = pill.scrollWidth;

            gsap.set(moving, { x: -avatarWidth });
            gsap.set(pill, { width: avatarWidth, x: -(avatarWidth / 2) });
            gsap.set(link, { scale: 0.6, opacity: 0 });

            gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    start: 'top center',
                    end: () => `+=${section.offsetHeight * 0.4}`,
                    scrub: 1,
                },
            })
                .to(moving, { x: 0, ease: 'none' }, 0)
                .to(pill, { x: 0, width: naturalWidth, ease: 'none' }, 0);

            const pop = gsap.timeline({ paused: true })
                .from(pill, { scale: 0.88, rotation: -5, duration: 1.5, ease: 'elastic.out(1,0.3)' }, 0)
                .to(link, { scale: 1, opacity: 1, duration: 1.4, ease: 'elastic.out(1,0.3)' }, 0.08);

            ScrollTrigger.create({
                trigger: section,
                start: () => `top+=${section.offsetHeight * 0.4} center`,
                onEnter: () => pop.play(),
                onLeaveBack: () => pop.reverse(),
            });
        }, section);

        return () => ctx.revert();
    }, []);

    // Drag / swipe the cards
    const onPointerDown = (e) => {
        dragRef.current = { startX: e.clientX, moved: false };
        sliderRef.current.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e) => {
        if (!dragRef.current) return;
        const dx = e.clientX - dragRef.current.startX;
        if (Math.abs(dx) > 4) dragRef.current.moved = true;
        setDragX(dx);
    };
    const onPointerUp = () => {
        if (!dragRef.current) return;
        const slideWidth = sliderRef.current.offsetWidth / perView;
        const steps = Math.round(-dragX / slideWidth);
        if (steps) go(index + steps);
        setDragX(0);
        setTimeout(() => { dragRef.current = null; }, 0);
    };
    // A drag shouldn't count as a click on the card underneath
    const onClickCapture = (e) => {
        if (dragRef.current && dragRef.current.moved) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    return (
        <section className={styles.section} id="partner" ref={sectionRef}>
            <div className={styles.bg} aria-hidden="true">
                <img className={styles.bgMedia} src={partnerBg} alt="" loading="lazy" decoding="async" />
                <div className={styles.bgShade} />
            </div>

            <div className={styles.inner}>
                <div className={styles.head}>
                    {marker}
                    <h2 className={styles.title}>
                        {HEADING[0]}
                        <br />
                        {HEADING[1]}
                    </h2>
                    <p className={styles.text}>{INTRO}</p>
                    {/* <a className={styles.btn} href={CTA_URL}>Get Started</a> */}
                </div>

                <div className={styles.together}>
                    <div className={styles.pill} ref={pillRef}>
                        <div className={styles.avatar}>
                            <img src={AVATARS[0]} alt="" loading="lazy" />
                        </div>
                        <svg className={styles.link} ref={linkRef} viewBox="0 0 32 32" fill="none" aria-hidden="true">
                            <path d="M14.1038 10.3114L18.8443 5.57087C20.9388 3.47638 24.3346 3.47638 26.4291 5.57087C28.5236 7.66536 28.5236 11.0612 26.4291 13.1557L21.6886 17.8962M9.36328 15.0519L5.57087 18.8443C3.47638 20.9388 3.47638 24.3346 5.57087 26.4291C7.66536 28.5236 11.0612 28.5236 13.1557 26.4291L16.9481 22.6367M11.2595 20.7405L19.7924 12.2076" stroke="currentColor" strokeWidth="2.34356" />
                        </svg>
                        <div className={styles.avatar} ref={movingRef}>
                            <img src={AVATARS[1]} alt="" loading="lazy" />
                        </div>
                    </div>
                </div>

                <div className={`${styles.cards} ${cardsIn ? styles.cardsIn : ''}`} ref={cardsRef}>
                    <div
                        className={styles.slider}
                        ref={sliderRef}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={onPointerUp}
                        onPointerCancel={onPointerUp}
                        onClickCapture={onClickCapture}
                    >
                        <div
                            className={`${styles.track} ${dragX ? styles.dragging : ''}`}
                            style={{ transform: `translate3d(calc(${-index * (100 / perView)}% + ${dragX}px), 0, 0)` }}
                        >
                            {CARDS.map((card, i) => (
                                <div
                                    key={card.title}
                                    className={styles.slide}
                                    style={{ flexBasis: `${100 / perView}%`, '--card-d': `${i * 120}ms` }}
                                    aria-label={`${i + 1} / ${CARDS.length}`}
                                    role="group"
                                >
                                    <div className={styles.card}>
                                        <div className={styles.cardTop}>
                                            <h3 className={styles.cardTitle}>{card.title}</h3>
                                            <span className={styles.cardIcon}><ArrowIcon /></span>
                                        </div>
                                        <CardArt layers={card.layers} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Arrows only when some cards are off screen (all four fit on wide screens) */}
                    {maxIndex > 0 && (
                        <div className={styles.nav}>
                            <button type="button" className={styles.arrow} aria-label="Previous slide" disabled={index === 0} onClick={() => go(index - 1)}>
                                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                    <path d="M13.3333 1.66666L5 9.99999L13.3333 18.3333" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                                </svg>
                            </button>
                            <button type="button" className={styles.arrow} aria-label="Next slide" disabled={index >= maxIndex} onClick={() => go(index + 1)}>
                                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                    <path d="M6.66669 1.66666L15 9.99999L6.66669 18.3333" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
