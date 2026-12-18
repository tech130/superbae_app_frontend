import React, { useEffect, useRef, useState } from 'react';
import styles from './WardrobeSection.module.css';
import useAppPageMedia from './useAppPageMedia';

// Closet and planner photos are from Unsplash (free to use under the Unsplash licence)
const IMG = (name) => `/images/wardrobe/${name}.webp`;
const TRYON_IMAGE = IMG('try-on');

// `accent` gets the animated gradient (theme.module.css → gradientText)
const HEADING = { lead: 'Everything you own,', accent: 'styled for you' };

// Ara AI, the in-app stylist, in the header's top-right corner. Art is cut from the app design
// (public/images/wardrobe/ara). A sample chat plays out step by step, like a live session.
const ARA = {
    name: 'Ara AI',
    badge: 'Your AI stylist',
    status: 'Live',
    text: 'Your clothes are already in your closet, and Ara knows every piece. Tell it where you’re headed and it matches what you own into a ready-to-wear look, suited to the weather, the occasion and your taste.',
    perks: ['Only uses what you own', 'Weather & occasion aware', 'Learns what you love'],
};
const ARA_IMG = (name) => `/images/wardrobe/ara/${name}.webp`;

// The sample conversation, played step by step: Ara "thinks" (shimmering label), then its reply
// writes in word by word. `*word*` is bold, `think` is the settled label, `outfit` adds the look
// card and `receipt` is the confirmation badge at the end.
const ARA_CHAT = [
    { from: 'me', text: 'Brunch with the girls at 11 ☕ What should I wear?' },
    {
        from: 'ara',
        think: 'Thought for 3s',
        text: 'It’s *31°* *and* *sunny* today ☀️ Here’s a light, breezy look matched from your closet:',
        outfit: { title: 'Everyday ease', note: 'Yellow top · light jeans · white sneakers' },
    },
    { from: 'me', text: 'Love it! Which bag? 👀' },
    {
        from: 'ara',
        think: 'Thought for 1s',
        text: 'Your *cream* *tote* ties it all together 👜 Want me to plan it for Saturday?',
    },
    { from: 'receipt', text: 'Saved to Saturday’s plan' },
];

// Chat timing (mirrors the reference): word stagger, thinking time, gaps, hold before replaying
const WORD_MS = 36;
const WRITE_TAIL_MS = 520;
const THINK_MS = 1600;
const GAP_MS = 900;
const HOLD_MS = 3000;
const COLLAPSE_MS = 480;

// Split a message into words; `*word*` marks the bold ones
const toWords = (text) => text.split(' ').map((w) => (
    w.startsWith('*') && w.endsWith('*') ? { w: w.slice(1, -1), b: true } : { w, b: false }
));

const writeMs = (text) => toWords(text).length * WORD_MS + WRITE_TAIL_MS;

const CheckIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

const SendIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <line x1="12" y1="19" x2="12" y2="5" />
        <polyline points="5 12 12 5 19 12" />
    </svg>
);

// One Ara turn: the thinking label, then the reply writing in, then its outfit card
const AraTurn = ({ m, phase }) => {
    let label = m.think;
    if (phase === 'think') label = 'Thinking';
    else if (phase === 'write') label = 'Articulating';
    return (
        <div className={`${styles.msg} ${styles.msgAra}`}>
            <img className={styles.msgAvatar} src={ARA_IMG('cloud')} alt="" />
            <div className={styles.msgBody}>
                <span className={`${styles.think} ${phase === 'done' ? '' : styles.thinkLive}`}>{label}</span>
                {phase !== 'think' && (
                    <p className={styles.araSays}>
                        {toWords(m.text).map((t, i) => (
                            <span key={i} className={`${styles.word} ${t.b ? styles.wordB : ''}`} style={{ '--d': `${i * WORD_MS}ms` }}>
                                {t.w}{' '}
                            </span>
                        ))}
                    </p>
                )}
                {m.outfit && phase === 'done' && (
                    <span className={styles.msgOutfit}>
                        <img src={ARA_IMG('outfit')} alt="" loading="lazy" />
                        <span>
                            <strong>{m.outfit.title}</strong>
                            <em>{m.outfit.note}</em>
                        </span>
                    </span>
                )}
            </div>
        </div>
    );
};

const AraCard = () => {
    // `shown` steps are on screen; `phase` is where the newest Ara turn is (think → write → done)
    const [shown, setShown] = useState(0);
    const [phase, setPhase] = useState('done');
    const [collapsing, setCollapsing] = useState(false);
    const [active, setActive] = useState(false);
    const [reduced, setReduced] = useState(false);
    const chatRef = useRef(null);

    useEffect(() => {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => setReduced(mq.matches);
        sync();
        mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
        return () => (mq.removeEventListener ? mq.removeEventListener('change', sync) : mq.removeListener(sync));
    }, []);

    // Only play the chat while it is on screen
    useEffect(() => {
        const el = chatRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setActive(true);
            return undefined;
        }
        const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.3 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    // Next step → (Ara: think → write → done) → ... → hold → fade away → start over
    useEffect(() => {
        if (!active || reduced) return undefined;
        const last = ARA_CHAT[shown - 1];
        let t;
        if (collapsing) {
            t = setTimeout(() => {
                setShown(0);
                setPhase('done');
                setCollapsing(false);
            }, COLLAPSE_MS);
        } else if (last && last.from === 'ara' && phase === 'think') {
            t = setTimeout(() => setPhase('write'), THINK_MS);
        } else if (last && last.from === 'ara' && phase === 'write') {
            t = setTimeout(() => setPhase('done'), writeMs(last.text));
        } else if (shown >= ARA_CHAT.length) {
            t = setTimeout(() => setCollapsing(true), HOLD_MS);
        } else {
            const next = ARA_CHAT[shown];
            t = setTimeout(() => {
                setPhase(next.from === 'ara' ? 'think' : 'done');
                setShown((n) => n + 1);
            }, shown === 0 ? GAP_MS / 2 : GAP_MS);
        }
        return () => clearTimeout(t);
    }, [shown, phase, collapsing, active, reduced]);

    const steps = reduced ? ARA_CHAT : ARA_CHAT.slice(0, shown);

    return (
        <aside className={styles.ara} aria-label="Ara AI stylist">
            <div className={styles.araHead}>
                <span className={styles.araWidget}>
                    <img src={ARA_IMG('cloud')} alt="" />
                </span>
                <span className={styles.araName}>
                    <strong>{ARA.name}</strong>
                    <em>{ARA.badge}</em>
                    <span className={styles.araStatus}>
                        <span className={styles.araLive} aria-hidden="true" />
                        {ARA.status}
                    </span>
                </span>
            </div>
            <p className={styles.araText}>{ARA.text}</p>
            <ul className={styles.araPerks}>
                {ARA.perks.map((p) => <li key={p}>{p}</li>)}
            </ul>

            {/* Sample chat: decorative, the copy above says what Ara does */}
            <div className={styles.araChat} ref={chatRef} aria-hidden="true">
                <div className={`${styles.araThread} ${collapsing ? styles.araCollapsing : ''}`}>
                    {steps.map((m, i) => {
                        // Earlier Ara turns are finished; only the newest one can still be thinking or writing
                        const stepPhase = reduced || i < steps.length - 1 ? 'done' : phase;
                        if (m.from === 'ara') return <AraTurn key={m.text} m={m} phase={stepPhase} />;
                        if (m.from === 'receipt') {
                            return (
                                <div key={m.text} className={styles.receipt}>
                                    <span><CheckIcon />{m.text}</span>
                                </div>
                            );
                        }
                        return (
                            <div key={m.text} className={`${styles.msg} ${styles.msgMe}`}>
                                <div className={styles.msgBody}>
                                    <span className={styles.msgBubble}>{m.text}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className={styles.araInput}>
                    <span>Ask Ara something…</span>
                    <span className={styles.araSend}><SendIcon /></span>
                </div>
            </div>
        </aside>
    );
};

const CATEGORIES = [
    'All',
    'Tops',
    'Bottoms',
    'Dresses',
    'Innerwear',
    'Nightwear',
    'Accessories',
    'Footwear',
];


// Closet pieces: public/images/wardrobe/Background.png, Background-1.png … Background-47.png
const BG = (n) => `/images/wardrobe/Background${n ? `-${n}` : ''}.png`;

// The header's closet strip (see STRIP_ROWS): a mix of pieces from each category
const CLOSET = [
    { image: BG(16), alt: 'Ivory anarkali', cat: 'Dresses' },
    { image: BG(34), alt: 'Raglan tee', cat: 'Tops' },
    { image: BG(14), alt: 'Grey wide-leg jeans', cat: 'Bottoms' },
    { image: BG(8), alt: 'White shoulder bag', cat: 'Accessories' },
    { image: BG(3), alt: 'White zip top', cat: 'Tops' },
    { image: BG(4), alt: 'White ballet flats', cat: 'Footwear' },
    { image: BG(15), alt: 'Teal saree', cat: 'Dresses' },
    { image: BG(1), alt: 'Black flared pants', cat: 'Bottoms' },
    { image: BG(46), alt: 'Denim halter jumpsuit', cat: 'Dresses' },
    { image: BG(20), alt: 'Pearl watch', cat: 'Accessories' },
    { image: BG(13), alt: 'Pink sneakers', cat: 'Footwear' },
];

// Closet card pieces, grouped by the chips above
const WARDROBE = {
    Tops: [[0, 'Wine bow top'], [2, 'Grey jersey tee'], [3, 'White zip top'], [5, 'Pink corset sweatshirt'], [7, 'Brown drape top'], [34, 'Raglan tee'], [40, 'Check puff-sleeve top'], [43, 'Red peplum cami'], [44, 'Brown tunic']],
    Bottoms: [[1, 'Black flared pants'], [6, 'Wine wrap skirt'], [9, 'Denim pleated skirt'], [11, 'Pink wide-leg trousers'], [14, 'Grey wide-leg jeans'], [37, 'Denim shorts']],
    Dresses: [[16, 'Ivory anarkali'], [15, 'Teal saree'], [22, 'Pink saree'], [38, 'Brown pinafore jumpsuit'], [39, 'Green gingham romper'], [46, 'Denim halter jumpsuit']],
    Innerwear: [[26, 'Grey bralette'], [35, 'Black sports bra'], [30, 'Wine sports bra'], [10, 'Black briefs'], [31, 'Grey briefs']],
    Nightwear: [[45, 'Grey hoodie'], [42, 'Lounge shorts'], [17, 'Striped socks'], [29, 'Pink socks']],
    Accessories: [[8, 'White shoulder bag'], [19, 'Black tote'], [20, 'Pearl watch'], [23, 'Pink strap watch'], [21, 'Brown sunglasses'], [27, 'Oval sunglasses'], [18, 'Gold hoop earrings'], [28, 'Gold chain earrings'], [32, 'Crystal necklace'], [36, 'Silver necklace'], [25, 'Rose-gold bracelet'], [41, 'Crystal tennis bracelet'], [24, 'Blue cap'], [33, 'Pink star cap']],
    'Footwear': [[4, 'White ballet flats'], [13, 'Pink sneakers'], [12, 'Bear slides'], [47, 'Burgundy ankle boots']],
};
const CLOSET_BY_CAT = Object.fromEntries(Object.entries(WARDROBE).map(([cat, items]) => (
    [cat, items.map(([n, alt]) => ({ image: BG(n), alt, cat }))]
)));
// "All" mixes pieces from each category
const CLOSET_ALL = [
    ...CLOSET_BY_CAT.Tops.slice(0, 2), CLOSET_BY_CAT.Bottoms[0], CLOSET_BY_CAT.Dresses[0],
    CLOSET_BY_CAT.Accessories[0], CLOSET_BY_CAT['Footwear'][1], CLOSET_BY_CAT.Bottoms[2],
    CLOSET_BY_CAT.Dresses[4], CLOSET_BY_CAT['Footwear'][3],
    CLOSET_BY_CAT.Tops[3], CLOSET_BY_CAT.Accessories[2], CLOSET_BY_CAT.Dresses[1],
];

// Each category shows at most twelve so the grid stays 4 × 3
const ALL_LIMIT = 12;

const WEEKLY_DRESSES = [
    { image: BG(16), name: 'Ivory anarkali' },
    { image: BG(15), name: 'Teal saree' },
    { image: BG(22), name: 'Pink saree' },
    { image: BG(38), name: 'Brown pinafore jumpsuit' },
    { image: BG(39), name: 'Green gingham romper' },
    { image: BG(46), name: 'Denim halter jumpsuit' },
];

const getPlannerWeek = (date) => {
    const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const weekNumber = Math.floor(monday.getTime() / (7 * 24 * 60 * 60 * 1000));
    const dresses = WEEKLY_DRESSES;
    const weekDress = dresses[((weekNumber % dresses.length) + dresses.length) % dresses.length];

    return {
        weekDress,
        days: Array.from({ length: 7 }, (_, index) => {
            const dayDate = new Date(monday);
            dayDate.setDate(monday.getDate() + index);
            return {
                key: dayDate.toISOString().slice(0, 10),
                day: new Intl.DateTimeFormat('en', { weekday: 'short' }).format(dayDate),
                date: dayDate.getDate(),
                isToday: dayDate.toDateString() === date.toDateString(),
                outfit: index === 2 ? weekDress.image : null,
            };
        }),
    };
};

const STYLE_PICKS = [16, 3, 1, 13].map(BG); // anarkali, zip top, flared pants, sneakers

// Header copy under the title, and the closet strip's two rows (split from the closet photos)
const HEAD_TEXT = 'Your clothes are all in one place. Mix and match what you already own into looks for work, weekends and every celebration in between.';
const HEAD_STATS = [
    { value: 'Every piece', label: 'in one closet' },
    { value: 'Endless looks', label: 'from what you own' },
    { value: '7 days', label: 'planned ahead' },
];
const STRIP_ROWS = [CLOSET.slice(0, 6), CLOSET.slice(5)].map((row) => row.map((c) => c.image));

export default function WardrobeSection({ marker }) {
    const media = useAppPageMedia();
    const wardrobeItems = media.wardrobe || [];
    const wardrobeTryOn = wardrobeItems.find((m) => m.image_url)?.image_url || TRYON_IMAGE;

    const [category, setCategory] = useState('All');
    const [today, setToday] = useState(null);
    const closet = (category === 'All' ? CLOSET_ALL : CLOSET_BY_CAT[category] || []).slice(0, ALL_LIMIT);

    useEffect(() => {
        const updateDate = () => setToday(new Date());
        updateDate();
        // Refresh at least once a minute so the card follows the user's local calendar.
        const timer = setInterval(updateDate, 60 * 1000);
        return () => clearInterval(timer);
    }, []);

    const planner = today ? getPlannerWeek(today) : null;

    // The bento's cards play their entrance (closet tiles, chat bubbles) once it scrolls into view
    const bentoRef = useRef(null);
    const [bentoIn, setBentoIn] = useState(false);
    useEffect(() => {
        const el = bentoRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setBentoIn(true);
            return undefined;
        }
        const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) {
                setBentoIn(true);
                io.disconnect();
            }
        }, { threshold: 0.2 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <section className={styles.section} id="wardrobe">
            <div className={styles.panel}>
                {/* ── HEADER ── */}
                <div className={styles.head}>
                    <div className={styles.headMain}>
                        {marker}
                        <h2 className={styles.title}>
                            {HEADING.lead} <br /> <span className={styles.accent}>{HEADING.accent}</span>
                        </h2>
                        <p className={styles.headText}>{HEAD_TEXT}</p>

                        <ul className={styles.stats}>
                            {HEAD_STATS.map((s) => (
                                <li key={s.label}>
                                    <strong>{s.value}</strong>
                                    <span>{s.label}</span>
                                </li>
                            ))}
                        </ul>

                        {/* Closet strip: two rows of your pieces drifting in opposite directions */}
                        <div className={styles.strip} aria-hidden="true">
                            <span className={styles.stripLabel}>
                                <span className={styles.stripDot} /> Your closet, synced
                            </span>
                            {STRIP_ROWS.map((row, r) => (
                                <div key={r} className={`${styles.stripRow} ${r ? styles.stripReverse : ''}`}>
                                    {/* Each row is listed twice so the loop is seamless */}
                                    {[...row, ...row].map((src, i) => (
                                        <img key={i} src={src} alt="" loading="lazy" />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                    <AraCard />
                </div>

                {/* ── BENTO ── */}
                <div className={`${styles.bento} ${bentoIn ? styles.bentoIn : ''}`} ref={bentoRef}>
                    {/* Try-on: your photo + pieces from your closet → the look on you */}
                    <article className={`${styles.card} ${styles.tryon}`}>
                        <div className={styles.cardHead}>
                            <span className={styles.kicker}>AI try-on</span>
                            <h3 className={styles.cardTitle}>See your outfit on you</h3>
                            <p className={styles.cardText}>
                                Pick pieces from your closet and see how they look together on you, before you get dressed.
                            </p>
                        </div>

                        <div className={styles.tryonVisual}>
                            <img
                                src={wardrobeTryOn}
                                alt="A pair of jeans from your closet shown on your photo"
                                loading="lazy"
                            />
                        </div>

                        <div className={styles.actions} aria-hidden="true">
                            <span className={styles.actionMain}>Save this look</span>
                            <span className={styles.action}>Share look</span>
                            <span className={styles.action}>Try another combo</span>
                        </div>
                    </article>

                    {/* Closet */}
                    <article className={`${styles.card} ${styles.closet}`}>
                        <div className={styles.cardHead}>
                            <span className={styles.kicker}>Your closet</span>
                            <h3 className={styles.cardTitle}>Every piece you own, organised</h3>
                        </div>
                        <div className={styles.chips} role="tablist" aria-label="Closet categories">
                            {CATEGORIES.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    role="tab"
                                    aria-selected={c === category}
                                    className={`${styles.chip} ${c === category ? styles.chipOn : ''}`}
                                    onClick={() => setCategory(c)}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                        <div className={styles.closetGrid}>
                            {/* Keyed by category too, so switching category drops the tiles in again */}
                            {closet.map((item, i) => (
                                <div key={`${category}-${item.image}`} className={styles.tile} style={{ '--i': i }}>
                                    <img src={item.image} alt={item.alt} loading="lazy" />
                                </div>
                            ))}
                        </div>
                    </article>

                    {/* Planner */}
                    <article className={`${styles.card} ${styles.planner}`}>
                        <div className={styles.cardHead}>
                            <span className={styles.kicker}>Outfit planner</span>
                            <h3 className={styles.cardTitle}>Plan the week from your closet</h3>
                        </div>
                        <div className={styles.week}>
                            {(planner ? planner.days : Array.from({ length: 7 }, (_, index) => null)).map((d, index) => (
                                <div key={d ? d.key : `loading-${index}`} className={`${styles.day} ${d && d.isToday ? styles.dayToday : ''}`}>
                                    <span className={styles.dayName}>{d ? d.day : '—'}</span>
                                    <span className={styles.dayDate}>{d ? d.date : '—'}</span>
                                    <span className={styles.daySlot}>
                                        {d && d.outfit && <img src={d.outfit} alt="" loading="lazy" />}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <p className={styles.eventNote}>
                            <span className={styles.dot} /> This week&apos;s pick · {planner ? planner.weekDress.name : 'Your closet'}
                        </p>
                    </article>

                    {/* Small cards */}
                    <article className={`${styles.card} ${styles.small}`} style={{ background: 'var(--sb-blush)' }}>
                        <div className={styles.bubbles} aria-hidden="true">
                            <span className={styles.bubbleIn} style={{ '--i': 0 }}>Which one for Saturday?</span>
                            <span className={styles.bubbleOut} style={{ '--i': 1 }}>The pink! 100% 💖</span>
                        </div>
                        <h3 className={styles.cardTitle}>Share a look, get real feedback</h3>
                        <p className={styles.cardText}>Send friends a private link to your outfit and let them help you pick.</p>
                    </article>

                    <article className={`${styles.card} ${styles.small}`} style={{ background: 'var(--sb-mint)' }}>
                        <div className={styles.picks} aria-hidden="true">
                            {STYLE_PICKS.map((src, i) => <img key={src} src={src} alt="" loading="lazy" style={{ '--i': i }} />)}
                        </div>
                        <h3 className={styles.cardTitle}>New combos from old favourites</h3>
                        <p className={styles.cardText}>Ara pairs pieces you already own in ways you haven’t tried, so your closet feels new again.</p>
                    </article>
                </div>
            </div>
        </section>
    );
}
