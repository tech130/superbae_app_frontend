import React, { useEffect, useMemo, useRef, useState } from 'react';
import styles from './TrackerSection.module.css';
import useAppPageMedia from './useAppPageMedia';

// TODO: replace placeholder copy and sample numbers with the final tracker content
// `accent` gets the animated gradient (theme.module.css → gradientText)
const HEADING = { lead: 'Your Life Has Patterns.', accent: 'Get to Know Them.' };
const INTRO =
    'Discover patterns, make smarter decisions, build better habits, and turn everyday insights into meaningful personal growth.';
const PANEL_TITLE = '';
// Closes the menu panel in place of a button: the feature in two bold lines
// const PANEL_NOTE = ['Know yourself in numbers.', 'From cycles to sleep to spending, every tap becomes a pattern you can finally see.'];
const PANEL_NOTE = ['Your whole day, tracked in one place.', 'From cycles to sleep to spending, every tap becomes a pattern you can finally see.'];

// One tab per tracker in the app. Each pairs a lifestyle photo (Unsplash, free to use) with an
// app-style card drawn in code; icons are cut from the design export (~64px, swap in larger ones when ready).
// Photos are shared by theme until each tracker has its own.
const PHOTOS = {
    cycle: { image: '/images/trackers/  -cycle.webp', position: '50% 30%' },
    body: { image: '/images/trackers/habits.webp', position: '62% 50%' },
    life: { image: '/images/trackers/progress.webp', position: '58% 50%' },
};

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

// `title` + `caption` are the copy over the photo; `captionPos` puts it at the 'top' or 'bottom'
// of the photo, whichever side that tracker's design leaves clear.
// `background` and `phone` are each tracker's own art: a full-bleed lifestyle photo and the app
// screen shown on a phone at the right. While either is empty the shared photo / drawn card stands in.
// `stat` drives the generic card: headline value, a chip, the last 7 days (0-100) and detail tags
const TABS = [
    {
        label: 'Track your period',
        icon: 'period',
        title: 'Periods tracker',
        captionPos: 'bottom',
        // TODO: path to this tracker's background photo and phone screen
        background: '/images/trackers/1.png',
        phone: '/images/trackers/11.png',
        caption: 'Log your period, flow and symptoms, and always know when your next cycle is due.',
        photo: 'cycle',
        ui: 'cycle',
    },
    {
        label: 'Log intimate moments',
        icon: 'intimacy',
        title: 'Intimacy tracker',
        captionPos: 'bottom',
        // TODO: path to this tracker's background photo and phone screen
        background: '/images/trackers/2.png',
        phone: '/images/trackers/22.png',
        caption: 'Keep a private log of intimate moments, protected and visible only to you.',
        photo: 'cycle',
        stat: { title: 'Intimacy', when: 'This week', value: '3', note: 'Private', week: [0, 60, 0, 60, 0, 0, 60], tags: ['🔒 Only you can see this'] },
    },
    {
        label: 'Log your daily mood',
        icon: 'mood',
        title: 'Mood tracker',
        captionPos: 'bottom',
        // TODO: path to this tracker's background photo and phone screen
        background: '/images/trackers/4.png',
        phone: '/images/trackers/44.png',
        caption: 'Tap how you feel in seconds and spot the patterns behind your days.',
        photo: 'cycle',
        ui: 'mood',
    },
    {
        label: 'Drink enough water',
        icon: 'water',
        title: 'Water tracker',
        captionPos: 'bottom',
        // TODO: path to this tracker's background photo and phone screen
        background: '/images/trackers/5.png',
        phone: '/images/trackers/55.png',
        caption: 'Hit your daily water goal with gentle reminders and one-tap logging.',
        photo: 'body',
        stat: { title: 'Water', when: 'Today', value: '6 / 8', note: 'glasses', week: [100, 75, 88, 100, 63, 88, 75], tags: ['💧 Next reminder 3:00 pm'] },
    },
    {
        label: 'Track your sleep',
        icon: 'sleep',
        title: 'Sleep tracker',
        captionPos: 'bottom',
        // TODO: path to this tracker's background photo and phone screen
        background: '/images/trackers/6.png',
        phone: '/images/trackers/66.png',
        caption: 'Track bedtime and wake-up, and see how rest shapes your mood and energy.',
        photo: 'body',
        stat: { title: 'Sleep', when: 'Last night', value: '7h 40m', note: '92% of goal', week: [80, 65, 90, 70, 85, 95, 92], tags: ['🌙 Bed 11:05 pm', '☀️ Up 6:45 am'] },
    },
    {
        label: 'Track your expenses',
        icon: 'expense',
        title: 'Expense tracker',
        captionPos: 'bottom',
        // TODO: path to this tracker's background photo and phone screen
        background: '/images/trackers/7.png',
        phone: '/images/trackers/77.png',
        caption: 'Note what you spend as you go and see where your money really goes.',
        photo: 'life',
        stat: { title: 'Expense', when: 'Today', value: '₹1,240', note: 'Under budget', week: [55, 30, 80, 45, 60, 95, 40], tags: ['🍜 Food ₹620', '🚕 Travel ₹380'] },
    },
    {
        label: 'Log sickness and symptoms',
        icon: 'sickness',
        title: 'Sickness tracker',
        captionPos: 'bottom',

        // TODO: path to this tracker's background photo and phone screen
        background: '/images/trackers/8.png',
        phone: '/images/trackers/88.png',
        caption: 'Log symptoms, medicines and your temperature day by day, and walk into the doctor’s with the full picture.',
        photo: 'life',
        stat: { title: 'Sickness', when: 'Day 2', value: '99.1°F', note: 'Feeling better', week: [0, 0, 0, 0, 0, 80, 55], tags: ['🤧 Cold & cough', '💊 Paracetamol 2 pm'] },
    },
    {
        label: 'Record body measurements',
        icon: 'measure',
        title: 'Body measurements',
        captionPos: 'bottom',
        // TODO: path to this tracker's background photo and phone screen
        background: '/images/trackers/9.png',
        phone: '/images/trackers/99.png',
        caption: 'Track waist, hips and more, and see real progress beyond the scale.',
        photo: 'body',
        stat: { title: 'Waist', when: 'This month', value: '26 in', note: '↓ 1 in', week: [90, 88, 86, 85, 84, 82, 80], tags: ['📏 Hips 36 in', '💪 Arms 10 in'] },
    },
    {
        label: 'Check your BMI',
        icon: 'bmi',
        title: 'BMI tracker',
        captionPos: 'top',
        // TODO: path to this tracker's background photo and phone screen
        background: '/images/trackers/3.png',
        phone: '/images/trackers/33.png',
        caption: 'Log your weight and height and watch your BMI trend over the months.',
        photo: 'body',
        stat: { title: 'BMI', when: 'Today', value: '21.8', note: 'Healthy range', week: [70, 68, 69, 66, 65, 64, 62], tags: ['⚖️ 56.4 kg', '↓ 0.6 kg this month'] },
    },
];

const MOODS = ['😞', '😕', '😐', '🙂', '😄'];
const MOOD_WEEK = [60, 40, 80, 70, 90, 100, 85];
const CYCLE = { day: 14, length: 28 };

const CycleCard = () => (
    <div className={styles.ui}>
        <div className={styles.uiHead}>
            <strong>Period</strong>
            <span>Tue, 21 Oct</span>
        </div>
        <div className={styles.uiCycle}>
            <span className={styles.uiRing} style={{ '--p': `${(CYCLE.day / CYCLE.length) * 100}%` }}>
                <b>{CYCLE.day}</b>
                <small>day</small>
            </span>
            <span className={styles.uiCycleText}>
                <strong>Ovulation window</strong>
                <span>Next period in {CYCLE.length - CYCLE.day} days</span>
            </span>
        </div>
        <div className={styles.uiTags}>
            <span>🩸 Light flow</span>
            <span>🌿 No cramps</span>
        </div>
    </div>
);

const MoodCard = () => (
    <div className={styles.ui}>
        <div className={styles.uiHead}>
            <strong>How are you feeling?</strong>
            <span>Tue, 21 Oct</span>
        </div>
        <div className={styles.uiMoods}>
            {MOODS.map((m, i) => (
                <span key={m} className={i === MOODS.length - 1 ? styles.uiMoodOn : ''} style={{ '--i': i }}>{m}</span>
            ))}
        </div>
        <WeekBars week={MOOD_WEEK} />
    </div>
);

const WeekBars = ({ week }) => (
    <div className={styles.uiBars}>
        {week.map((v, i) => (
            <span key={i} className={styles.uiBar} style={{ '--i': i }}>
                <i style={{ height: `${Math.max(v, 4)}%` }} />
                <small>{DAYS[i]}</small>
            </span>
        ))}
    </div>
);

const StatCard = ({ stat }) => (
    <div className={styles.ui}>
        <div className={styles.uiHead}>
            <strong>{stat.title}</strong>
            <span>{stat.when}</span>
        </div>
        <div className={styles.uiStat}>
            <b>{stat.value}</b>
            <em>{stat.note}</em>
        </div>
        <WeekBars week={stat.week} />
        <div className={styles.uiTags}>
            {stat.tags.map((t, i) => <span key={t} style={{ '--i': i }}>{t}</span>)}
        </div>
    </div>
);

const UI_CARDS = { cycle: CycleCard, mood: MoodCard };

const Icon = ({ name }) => (
    <img className={styles.navIcon} src={`/images/trackers/icons/${name}.webp`} alt="" width="28" height="28" />
);

const Visual = ({ tab }) => {
    const Card = UI_CARDS[tab.ui];
    const photo = tab.background ? { image: tab.background, position: '50% 50%' } : PHOTOS[tab.photo];
    let front;
    if (tab.phone) front = <img className={styles.phone} src={tab.phone} alt="" loading="lazy" />;
    else if (Card) front = <Card />;
    else front = <StatCard stat={tab.stat} />;
    return (
        <div className={styles.visual} style={{ backgroundImage: `url(${photo.image})` }}>
            <img src={photo.image} alt="" loading="lazy" style={{ objectPosition: photo.position }} />
            {front}
        </div>
    );
};

const Caption = ({ tab }) => (
    <>
        {tab.badge && <div className={styles.badge}>{tab.badge}</div>}
        <div className={styles.captionBlock}>
            {tab.title && <h4 className={styles.captionTitle}>{tab.title}</h4>}
            <p className={styles.caption}>{tab.caption}</p>
        </div>
    </>
);

const captionPosClass = (tab) => (tab.captionPos === 'top' ? styles.captionTop : styles.captionBottom);

// Desktop autoplay: the list moves to the next tracker every AUTO_MS; the line under the active
// row fills over that time and its animationend advances. Off on phones (accordion) and for
// reduced motion; paused on hover/focus and while the section is off screen.
const AUTO_MS = 4500;

export default function TrackerSection({ marker }) {
    const media = useAppPageMedia();
    // Admin uploads tracker background images with ordering 0-8 (one per tracker).
    // Image items come first (by ordering), video items after.
    const trackerItems = (media.trackers || []).filter((m) => m.image_url);
    const tabs = useMemo(() => TABS.map((t, i) => ({
        ...t,
        background: trackerItems[i]?.image_url || t.background,
    })), [trackerItems]);

    const [active, setActive] = useState(0);
    const [auto, setAuto] = useState(false);
    const [hold, setHold] = useState(false);
    const [inView, setInView] = useState(false);
    const tabsRef = useRef(null);

    useEffect(() => {
        const mq = window.matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
        const sync = () => setAuto(mq.matches);
        sync();
        mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
        return () => (mq.removeEventListener ? mq.removeEventListener('change', sync) : mq.removeListener(sync));
    }, []);

    useEffect(() => {
        const el = tabsRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setInView(true);
            return undefined;
        }
        const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    // Each tracker photo is several MB and is drawn as a CSS background, which browsers can't
    // lazy-load. Only build a layer once the section is close and that tab has been reached
    // (plus the next tab, so the cross-fade never waits on a download).
    const [near, setNear] = useState(false);
    const [seen, setSeen] = useState(() => new Set());
    const sectionRef = useRef(null);
    useEffect(() => {
        const el = sectionRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setNear(true);
            return undefined;
        }
        const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) {
                setNear(true);
                io.disconnect();
            }
        }, { rootMargin: '800px 0px' });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    useEffect(() => {
        if (!near) return;
        setSeen((prev) => {
            const nextIdx = (active + 1) % TABS.length;
            if (prev.has(active) && prev.has(nextIdx)) return prev;
            const s = new Set(prev);
            s.add(active);
            s.add(nextIdx);
            return s;
        });
    }, [near, active]);

    const next = () => setActive((a) => (a + 1) % TABS.length);

    return (
        <section className={styles.section} id="trackers" ref={sectionRef}>
            <div className={styles.inner}>
                <div className={styles.grid}>
                    <div className={styles.head}>
                        <div>
                            {marker}
                            <h2 className={styles.title}>
                                {HEADING.lead} <span className={styles.accent}>{HEADING.accent}</span>
                            </h2>
                        </div>
                        <p className={styles.text}>{INTRO}</p>
                    </div>

                    <div
                        className={styles.tabs}
                        ref={tabsRef}
                        onMouseEnter={() => setHold(true)}
                        onMouseLeave={() => setHold(false)}
                        onFocus={() => setHold(true)}
                        onBlur={() => setHold(false)}
                    >
                        {/* Desktop: visuals stacked behind the panel, cross-faded by the active tab */}
                        <div className={styles.bgWrap} aria-hidden="true">
                            {tabs.map((tab, i) => (
                                <div key={tab.label} className={`${styles.layer} ${i === active ? styles.on : ''}`}>
                                    {seen.has(i) && <Visual tab={tab} />}
                                </div>
                            ))}
                        </div>

                        <div className={styles.panel}>
                            <h3 className={styles.panelTitle}>{PANEL_TITLE}</h3>

                            <div className={styles.nav} role="tablist">
                                {tabs.map((tab, i) => (
                                    <div key={tab.label} className={`${styles.navItem} ${i === active ? styles.navItemOn : ''}`}>
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={i === active}
                                            className={styles.navBtn}
                                            onClick={() => setActive(i)}
                                        >
                                            <Icon name={tab.icon} />
                                            <span>{tab.label}</span>
                                        </button>
                                        {auto && i === active && (
                                            <span
                                                className={styles.navProgress}
                                                style={{
                                                    animationDuration: `${AUTO_MS}ms`,
                                                    animationPlayState: hold || !inView ? 'paused' : 'running',
                                                }}
                                                onAnimationEnd={next}
                                                aria-hidden="true"
                                            />
                                        )}

                                        {/* Mobile: the active tab opens its own visual underneath */}
                                        <div className={styles.mobGrid}>
                                            <div className={styles.mobMask}>
                                                <div className={styles.mobEl}>
                                                    <Visual tab={tab} />
                                                    <div className={styles.mobCaption}>
                                                        <Caption tab={tab} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <p className={styles.panelNote}>
                                <strong>{PANEL_NOTE[0]}</strong>
                                <span>{PANEL_NOTE[1]}</span>
                            </p>
                        </div>

                        <div className={styles.captionWrap}>
                            {tabs.map((tab, i) => (
                                <div
                                    key={tab.label}
                                    className={`${styles.captionLayer} ${captionPosClass(tab)} ${i === active ? styles.on : ''}`}
                                >
                                    <Caption tab={tab} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

