import React, { useEffect, useRef, useState } from 'react';
import JournalIcon from './JournalIcons';
import styles from './JournalSection.module.css';
import useAppPageMedia from './useAppPageMedia';
import LazyVideo from '../shared/LazyVideo';

// TODO: replace placeholder copy with the final journal content
// The heading covers the journal as a whole; the chips name its journal types.
// `accent` gets the animated gradient (theme.module.css → gradientText)
const HEADING = { accent: 'Write, reflect, remember.', rest: 'A journal for every part of your day.' };
const INTRO =
    'Start the morning with intention, let go at night, catch a dream before it fades or vent without judgment. Guided prompts walk you through every page.';

const CTA = { label: 'See all journals', href: '#' };

// Floating bits around each slide's phone screen: they fly out from the screen whenever that
// slide comes up, then float. `side` puts one left ('l') or right ('r') of the screen, `y` is its
// height in % of the container, `r` its tilt; `mobile: false` hides it on phones.
const FLOAT_WAVE = [6, 12, 18, 9, 15, 20, 11, 7, 14, 10];

const FloatPiece = ({ p }) => {
    if (p.kind === 'prompt' || p.kind === 'note') {
        return (
            <span className={p.kind === 'note' ? styles.floatNote : styles.floatPrompt}>
                <small>{p.label}</small>
                {p.text}
            </span>
        );
    }
    if (p.kind === 'voice') {
        return (
            <span className={styles.floatVoice}>
                <i className={styles.floatPlay}>▶</i>
                <span className={styles.floatWave}>
                    {FLOAT_WAVE.map((h, i) => <b key={i} style={{ height: h }} />)}
                </span>
                {p.text}
            </span>
        );
    }
    return (
        <span className={styles.floatChip}>
            <JournalIcon name={p.icon} size={15} />
            {p.text}
        </span>
    );
};

// One slide per journal type, faded in turn like the vivo V80 "Personalization" showcase.
// Content, icons and screens come from the app design (public/images/journal); `screen` is the
// app screen shown rising from the bottom, `points` the guided sections it walks you through,
// `floats` the bits that fly out around the screen (see SlideFloats).
// A slide can instead take `video` (a 1280×680 .webm on a flat background) or `image`; match `bg` to it.
// `clip` is a lifestyle video shown under the text, playing while its tab is the active one.
const CLIP_BASE = 'https://pub-1d51373d7577407b807456854c9d12eb.r2.dev/';
const CARDS = [
    {
        title: 'Morning journal',
        clip: `${CLIP_BASE}woman-typing-on-phone-in-sunny-urban-park-2026-10-02-14-19-47-utc.mp4`,
        text: 'Let’s start your day with intention. Check in with how you feel, choose what you want more of today and line up your tasks.',
        points: ['How are you feeling?', 'What you want more of', 'To-do list', 'Affirmations'],
        icon: '/images/journal/morning-icon.webp',
        screen: '/images/journal/1.png',
        bg: 'var(--sb-butter)',
        floats: [
            { kind: 'chip', icon: 'sun', text: 'Good morning, Aara', side: 'l', y: 22, r: -5 },
            { kind: 'note', label: 'Intention', text: 'Be kind to myself today', side: 'l', y: 62, r: 4, mobile: false },
            { kind: 'chip', icon: 'smile', text: 'Feeling energised', side: 'r', y: 30, r: 5 },
            { kind: 'chip', icon: 'check', text: '3 of 5 tasks done', side: 'r', y: 70, r: -4, mobile: false },
        ],
    },
    {
        title: 'Night journal',
        clip: `${CLIP_BASE}woman-using-phone-and-taking-notes-at-desk-2026-10-02-12-19-43-utc.mov`,
        text: 'Let’s reflect and release. Note how the day felt, what you’re grateful for, and anything you want to let go of before sleep.',
        points: ['How are you feeling?', 'Grateful for', 'Tasks for tomorrow', 'Let go'],
        icon: '/images/journal/night-icon.webp',
        screen: '/images/journal/2.png',
        bg: 'var(--sb-sky)',
        floats: [
            { kind: 'chip', icon: 'moon', text: 'Wind-down · 10:30 pm', side: 'l', y: 22, r: -5 },
            { kind: 'note', label: 'Grateful for', text: 'A long walk & mom’s call', side: 'l', y: 62, r: 4, mobile: false },
            { kind: 'chip', icon: 'leaf', text: 'Let go of work stress', side: 'r', y: 30, r: 5 },
            { kind: 'chip', icon: 'sleep', text: 'Sleep goal · 8h', side: 'r', y: 70, r: -4, mobile: false },
        ],
    },
    {
        title: 'Dream journal',
        clip: `${CLIP_BASE}hf_20261031_222042_8766d291-569e-4cbf-bc43-291b70e07c39.mp4`,
        text: 'Write or speak your dream the moment you wake, then tag how it felt, the kind of dream, where it happened and who was in it.',
        points: ['Day or night dream', 'Lucid, recurring, vivid', 'Places & people'],
        icon: '/images/journal/dream-icon.webp',
        screen: '/images/journal/3.png',
        bg: 'var(--sb-lilac)',
        floats: [
            { kind: 'chip', icon: 'cloud', text: 'Lucid dream', side: 'l', y: 22, r: -5 },
            { kind: 'prompt', label: 'Symbols', text: 'Ocean, keys, a red door', side: 'l', y: 62, r: 4, mobile: false },
            { kind: 'voice', text: '0:58', side: 'r', y: 30, r: 5 },
            { kind: 'chip', icon: 'repeat', text: 'Recurring · 3rd time', side: 'r', y: 70, r: -4, mobile: false },
        ],
    },
    {
        title: 'Vent journal',
        clip: `${CLIP_BASE}woman-using-phone-on-park-bench-outdoors-2026-10-02-10-32-21-utc.mp4`,
        text: 'Write or speak freely, no judgment, just you. Name the feeling, what triggered it and how intense it is, then pick what you need.',
        points: ['What’s on your mind', 'What triggered this', 'Intensity 1–10', 'What you need now'],
        icon: '/images/journal/vent-icon.webp',
        screen: '/images/journal/4.png',
        bg: 'var(--sb-peach)',
        floats: [
            { kind: 'chip', icon: 'gauge', text: 'Intensity 7/10', side: 'l', y: 22, r: -5 },
            { kind: 'prompt', label: 'What triggered this', text: 'Missed a deadline at work', side: 'l', y: 62, r: 4, mobile: false },
            { kind: 'voice', text: '1:12', side: 'r', y: 30, r: 5 },
            { kind: 'chip', icon: 'heart', text: 'What I need: a hug', side: 'r', y: 70, r: -4, mobile: false },
        ],
    },
];

const SlideFloats = ({ floats }) => (
    <div className={styles.floats} aria-hidden="true">
        {floats.map((p, i) => (
            <span
                key={p.text}
                className={`${styles.floatItem} ${p.side === 'l' ? styles.floatLeft : styles.floatRight} ${p.mobile === false ? styles.floatDesktop : ''}`}
                style={{
                    '--y': `${p.y}%`,
                    '--r': `${p.r}deg`,
                    '--d': `${250 + i * 110}ms`,
                    '--float': `${3 + (i % 3) * 0.6}s`,
                }}
            >
                <span className={styles.floatBob}>
                    <FloatPiece p={p} />
                </span>
            </span>
        ))}
    </div>
);

const SLIDE_MS = 5000; // autoplay time per slide
const RING = 2 * Math.PI * 19; // circumference of the progress ring (r = 19)

// Three ways to journal, shown as cards under the tabbed slides. Each card runs its own demo:
// the entry "records" for REC_MS while the text types itself out, shows "saved" for SAVED_MS, then loops.
const REC_MS = 12000;
const SAVED_MS = 2500;
const TICK_MS = 100;
const MODES = [
    {
        key: 'text',
        emoji: 'pen',
        label: 'Text',
        title: 'Write it down',
        text: 'Type freely with guided prompts, tag your mood and sprinkle in emojis. Your day, in your words.',
        bg: 'var(--sb-butter)',
        live: 'Writing',
        transcript: 'Dear diary ☀️ Woke up early, had chai on the balcony and finally cleared my to-do list ✅ Grateful for small wins 💛',
    },
    {
        key: 'voice',
        emoji: 'mic',
        label: 'Voice note',
        title: 'Just say it',
        text: 'Speak a voice note and Superbae writes it up as an entry, in English, Hindi or Hinglish.',
        bg: 'var(--sb-sky)',
        live: 'Recording voice',
    },
    {
        key: 'video',
        emoji: 'video',
        label: 'Video',
        title: 'Show the moment',
        text: 'Record a quick video and Superbae writes up what you said, so the memory and the words stay together.',
        bg: 'var(--sb-peach)',
        live: 'Recording video',
        video: '/images/journal/J-1-original.mp4',
    },
].map((m) => ({ ...m, words: m.transcript ? m.transcript.split(' ') : [] }));
const BARS = 28;

const clock = (ms) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const JournalDemo = ({ mode }) => {
    const ref = useRef(null);
    const [elapsed, setElapsed] = useState(0);
    const [paused, setPaused] = useState(false);
    const [inView, setInView] = useState(false);
    const [still, setStill] = useState(false);

    // Reduced motion: show a finished entry instead of the loop
    useEffect(() => {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setStill(true);
            setElapsed(REC_MS);
        }
    }, []);

    useEffect(() => {
        const el = ref.current;
        if (!el || !('IntersectionObserver' in window)) {
            setInView(true);
            return undefined;
        }
        const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const running = inView && !paused && !still;
    useEffect(() => {
        if (!running) return undefined;
        const id = setInterval(() => setElapsed((t) => (t + TICK_MS >= REC_MS + SAVED_MS ? 0 : t + TICK_MS)), TICK_MS);
        return () => clearInterval(id);
    }, [running]);

    const saved = elapsed >= REC_MS;
    const recording = running && !saved;
    const words = Math.min(mode.words.length, Math.floor((elapsed / REC_MS) * (mode.words.length + 1)));
    let status = mode.live;
    if (saved) status = 'Saved to today’s entry';
    else if (paused || still) status = 'Paused';
    const meta = mode.key === 'text' ? `${words} words` : clock(Math.min(elapsed, REC_MS));

    let media;
    if (mode.key === 'text') {
        media = (
            <p className={`${styles.recText} ${styles.recTextOnly}`} aria-hidden="true">
                {/* Each new word fades up out of a slight blur as it lands */}
                {mode.words.slice(0, words).map((w, i) => (
                    <span key={`${mode.key}-${i}`} className={styles.recWord}>{w} </span>
                ))}
                {!saved && !still && <span className={styles.caret} />}
            </p>
        );
    } else if (mode.video) {
        media = (
            <div className={styles.recVideo} aria-hidden="true">
                <LazyVideo src={mode.video} loop />
                <span className={styles.recVideoTag}>● REC</span>
            </div>
        );
    } else {
        media = (
            <div className={`${styles.recWave} ${recording ? styles.recWaveLive : ''}`} aria-hidden="true">
                {Array.from({ length: BARS }).map((_, i) => (
                    <i key={i} style={{ animationDuration: `${0.7 + ((i * 7) % 6) / 10}s`, animationDelay: `-${(i * 13) % 10 / 10}s` }} />
                ))}
            </div>
        );
    }

    return (
        <div className={styles.recorder} ref={ref}>
            <div className={styles.recHead}>
                <button
                    type="button"
                    className={styles.recBtn}
                    aria-label={paused ? `Play ${mode.label} demo` : `Pause ${mode.label} demo`}
                    onClick={() => setPaused(!paused)}
                    disabled={still}
                >
                    <span className={paused || still ? styles.recIconPlay : styles.recIconPause} />
                </button>
                <span className={styles.recStatus} aria-hidden="true">
                    <i className={`${styles.recDot} ${recording ? styles.recDotLive : ''} ${saved ? styles.recDotSaved : ''}`} />
                    {status}
                </span>
                <span className={styles.recTime} aria-hidden="true">{meta}</span>
            </div>
            {media}
        </div>
    );
};

const MockPage = ({ card }) => (
    <div className={styles.mock}>
        <div className={styles.mockPage}>
            <strong className={styles.mockTitle}>{card.page}</strong>
            {Array.from({ length: card.lines }).map((_, i) => (
                <span key={i} className={styles.mockLine} style={{ width: `${92 - i * 14}%` }} />
            ))}
        </div>
        <span className={styles.mockChip}>{card.chip}</span>
    </div>
);

const Arrow = ({ dir }) => (
    <svg viewBox="0 0 42 42" fill="none" aria-hidden="true">
        <path
            d={dir === 'prev' ? 'M23.1 28.35L15.23 21L23.1 13.65' : 'M18.9 13.65L26.77 21L18.9 28.35'}
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

export default function JournalSection({ marker }) {
    const media = useAppPageMedia();
    const journalItems = media.journal || [];
    const journalVideo = journalItems.find((m) => m.video_url)?.video_url || null;
    // Patch the video card's src at runtime if the admin has uploaded one
    const modes = MODES.map((m) => (
        m.key === 'video' && journalVideo ? { ...m, video: journalVideo } : m
    ));

    const [current, setCurrent] = useState(0);
    const [playing, setPlaying] = useState(true);
    const [inView, setInView] = useState(false);
    // Clip videos only get a src once the slideshow has been on screen, so they don't download early
    const [seen, setSeen] = useState(false);
    useEffect(() => { if (inView) setSeen(true); }, [inView]);
    const showcaseRef = useRef(null);

    // Visitors who prefer reduced motion start paused
    useEffect(() => {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    }, []);

    // Autoplay only runs while the slideshow is on screen, so it starts at slide 1 when reached
    useEffect(() => {
        const el = showcaseRef.current;
        if (!el || !('IntersectionObserver' in window)) {
            setInView(true);
            return undefined;
        }
        const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const go = (i) => setCurrent((i + CARDS.length) % CARDS.length);

    // Arrow keys move between tabs (standard tablist behaviour) and focus follows
    const onTabKey = (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = current + 1;
        else if (e.key === 'ArrowLeft') next = current - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = CARDS.length - 1;
        if (next === null) return;
        e.preventDefault();
        const i = (next + CARDS.length) % CARDS.length;
        go(i);
        const tab = document.getElementById(`journal-tab-${i}`);
        if (tab) tab.focus();
    };

    const running = playing && inView;
    useEffect(() => {
        if (!running) return undefined;
        const t = setTimeout(() => go(current + 1), SLIDE_MS);
        return () => clearTimeout(t);
    }, [current, running]);

    // The active slide's video restarts each time it comes up; every other video stays paused
    const videoRefs = useRef([]);
    useEffect(() => {
        videoRefs.current.forEach((v, i) => {
            if (!v) return;
            if (i !== current) {
                v.pause();
                v.currentTime = 0;
            }
        });
    }, [current]);
    useEffect(() => {
        const v = videoRefs.current[current];
        if (!v) return;
        if (running) {
            const p = v.play();
            if (p && p.catch) p.catch(() => { });
        } else {
            v.pause();
        }
    }, [current, running, seen]); // `seen` too: clip videos only get their src once in view

    return (
        <section className={styles.outer} id="journal">
            <div className={styles.panel}>
                <div className={styles.head}>
                    <div className={styles.headMain}>
                        {marker}
                        <h2 className={styles.title}>
                            <span className={styles.accent}>{HEADING.accent}</span>
                            <br />
                            {HEADING.rest}
                        </h2>
                        <p className={styles.text}>{INTRO}</p>
                    </div>
                </div>

                {/* Fade slideshow: tabs advance one by one every SLIDE_MS */}
                <div className={styles.showcase} ref={showcaseRef}>
                    <div className={styles.tabs} role="tablist" aria-label="Journal types">
                        {CARDS.map((card, i) => (
                            <button
                                key={card.title}
                                type="button"
                                role="tab"
                                id={`journal-tab-${i}`}
                                aria-selected={i === current}
                                aria-controls={`journal-panel-${i}`}
                                tabIndex={i === current ? 0 : -1}
                                className={`${styles.tab} ${i === current ? styles.tabOn : ''}`}
                                style={{ '--tab-bg': card.bg }}
                                onClick={() => go(i)}
                                onKeyDown={onTabKey}
                            >
                                {card.icon && <img className={styles.tabIcon} src={card.icon} alt="" />}
                                {card.title}
                            </button>
                        ))}
                    </div>

                    <div className={styles.slides}>
                        {CARDS.map((card, i) => (
                            <div
                                key={card.title}
                                className={`${styles.slide} ${i === current ? styles.slideOn : ''}`}
                                role="tabpanel"
                                id={`journal-panel-${i}`}
                                aria-labelledby={`journal-tab-${i}`}
                                aria-hidden={i !== current}
                            >
                                {/* Text sits inside the container, top left; the art fills the rest */}
                                <div
                                    className={`${styles.figure} ${card.video || card.image ? styles.figureArt : ''}`}
                                    style={{ backgroundColor: card.bg }}
                                >
                                    {card.video && (
                                        <video
                                            ref={(el) => { videoRefs.current[i] = el; }}
                                            className={styles.media}
                                            src={card.video}
                                            muted
                                            playsInline
                                            preload="metadata"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {!card.video && card.image && <img className={styles.media} src={card.image} alt="" loading="lazy" />}
                                    {card.screen && (
                                        <div className={styles.screen}>
                                            <img src={card.screen} alt={`${card.title} screen in the Superbae app`} loading="lazy" />
                                        </div>
                                    )}
                                    {!card.video && !card.image && !card.screen && <MockPage card={card} />}
                                    {card.floats && <SlideFloats floats={card.floats} />}
                                    <div className={styles.txt}>
                                        <h3 className={styles.slideTitle}>
                                            {card.icon && <img className={styles.slideIcon} src={card.icon} alt="" />}
                                            {card.title}
                                        </h3>
                                        <p className={styles.slideText}>{card.text}</p>
                                        {card.points && (
                                            <ul className={styles.points}>
                                                {card.points.map((pt) => <li key={pt}>{pt}</li>)}
                                            </ul>
                                        )}
                                        {card.clip && (
                                            <div className={styles.clip}>
                                                <video
                                                    ref={card.video ? undefined : (el) => { videoRefs.current[i] = el; }}
                                                    src={seen ? card.clip : undefined}
                                                    muted
                                                    loop
                                                    playsInline
                                                    preload={i === current ? 'auto' : 'metadata'}
                                                    aria-hidden="true"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* <div className={styles.controls}>
                        <span className={styles.count} aria-live="polite">
                            <b>{current + 1}</b> / {CARDS.length}
                        </span>
                        <button
                            type="button"
                            className={styles.play}
                            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
                            onClick={() => setPlaying(!playing)}
                        >
                            <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
                                <circle cx="20" cy="20" r="19" stroke="rgba(17, 17, 17, 0.08)" strokeWidth="1.5" />
                                <circle
                                    key={current}
                                    className={styles.ring}
                                    cx="20"
                                    cy="20"
                                    r="19"
                                    strokeWidth="1.5"
                                    strokeDasharray={RING}
                                    style={{ '--ring': RING, animationDuration: `${SLIDE_MS}ms`, animationPlayState: playing && inView ? 'running' : 'paused' }}
                                    onAnimationEnd={() => go(current + 1)}
                                />
                            </svg>
                            <span className={playing ? styles.iconPause : styles.iconPlay} />
                        </button>
                        <button type="button" className={styles.arrow} aria-label="Previous slide" onClick={() => go(current - 1)}>
                            <Arrow dir="prev" />
                        </button>
                        <button type="button" className={styles.arrow} aria-label="Next slide" onClick={() => go(current + 1)}>
                            <Arrow dir="next" />
                        </button>
                    </div> */}
                </div>

                {/* Three ways to journal, each with its own live demo */}
                <div className={styles.modes}>
                    {modes.map((m) => (
                        <article key={m.key} className={styles.modeCard}>
                            <span className={styles.modeTag} style={{ backgroundColor: m.bg }}>
                                <JournalIcon name={m.emoji} size={18} />
                                {m.label}
                            </span>
                            <h3 className={styles.modeTitle}>{m.title}</h3>
                            <p className={styles.modeText}>{m.text}</p>
                            <JournalDemo mode={m} />
                        </article>
                    ))}
                </div>

                {/* <div className={styles.buttons}>
                    <a className={styles.btn} href={CTA.href}>{CTA.label}</a>
                </div> */}
            </div>
        </section>
    );
}
