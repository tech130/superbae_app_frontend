import React, { useCallback, useEffect, useRef, useState } from 'react';
import AppLeadModal from '../app-page/AppLeadModal';
import styles from './AppHero.module.css';
import useAppPageMedia from '../app-page/useAppPageMedia';
import LazyVideo from '../shared/LazyVideo';

// TODO: replace with the real store listings once the app is published
const APP_STORE_URL = '#';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.supergirl.app';

const LINE_ONE = ['We', 'remember'];
const LINE_TWO = ['your', ' life story*'];
// Words the second line flicks through before landing on LINE_TWO. Empty list: no flicker.
const TICKS = ['Your week', 'Workouts', 'Budgets', 'Habits', 'Trips', 'Journals', 'Deadlines'];
const MANIFESTO =
    'How well do you really know yourself? Superbae helps you discover who you are, organize your life, and plan your future. Meet like-minded women, find happiness in new experiences, and transform together.';

const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const RISE = [
    { opacity: 0, transform: 'translate3d(0,18px,0)', filter: 'blur(8px)' },
    { opacity: 1, transform: 'translate3d(0,0,0)', filter: 'blur(0px)' },
];

const clamp01 = (n) => Math.min(Math.max(n, 0), 1);

// The hero sits under the site header, so the page's own scroll drives the effects.
// Video top edge starts at 43% of the viewport and rolls up to 0 over 75% of a screen;
// until the stage sticks it is still below the header, so subtract where it currently is.
const filmCut = (section) => {
    const vh = window.innerHeight;
    const top = section.getBoundingClientRect().top;
    const edge = vh * 0.43 * (1 - clamp01(window.scrollY / (vh * 0.75)));
    return Math.max(edge - Math.max(top, 0), 0);
};

export default function AppHero() {
    // Tapping a store button first asks for a name and email (saved as an app download lead)
    const [lead, setLead] = useState(null);
    const closeLead = useCallback(() => setLead(null), []);
    const ask = (platform, storeUrl) => (e) => {
        e.preventDefault();
        setLead({ platform, storeUrl });
    };
    const media = useAppPageMedia();
    const appHeroItems = media.app_hero || [];
    const heroVideo = appHeroItems.find((m) => m.video_url)?.video_url || null;
    const heroPoster = appHeroItems.find((m) => m.poster_url)?.poster_url || undefined;

    const sectionRef = useRef(null);
    const stageRef = useRef(null);
    const firstRef = useRef(null);
    const titleRef = useRef(null);
    const labelRef = useRef(null);
    const subRef = useRef(null);
    const ctaRef = useRef(null);
    const qrRef = useRef(null);
    const manifestoRef = useRef(null);
    const [intro, setIntro] = useState(true);
    const [manifestoOn, setManifestoOn] = useState(false);

    // Title size: the longest line fills the padded width exactly, whatever the copy is
    useEffect(() => {
        const title = titleRef.current;
        if (!title) return;
        const fit = () => {
            const fontSize = parseFloat(getComputedStyle(title).fontSize);
            let widest = 0;
            title.querySelectorAll(`.${styles.ln}`).forEach((ln) => {
                const words = ln.querySelectorAll(`.${styles.w}`);
                if (!words.length) return;
                const left = words[0].getBoundingClientRect().left;
                const right = words[words.length - 1].getBoundingClientRect().right;
                widest = Math.max(widest, right - left);
            });
            if (widest && fontSize) title.style.setProperty('--nk-div', ((widest / fontSize) * 1.017).toFixed(3));
        };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); else fit();
        window.addEventListener('resize', fit);
        return () => window.removeEventListener('resize', fit);
    }, []);

    // Intro: line one switches on word by word, line two flicks through TICKS and lands,
    // then the video wipes up from the bottom to 43% and the rest rises out of a blur
    useEffect(() => {
        const title = titleRef.current;
        const stage = stageRef.current;
        if (!title || !stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setIntro(false);
            return;
        }
        const k = window.innerWidth <= 900 ? 0.75 : 1;
        const timers = [];
        const anims = [];
        const at = (ms, fn) => timers.push(setTimeout(fn, ms * k));
        const play = (el, frames, opts) => {
            if (!el || !el.animate) return null;
            const a = el.animate(frames, { easing: EASE, fill: 'both', ...opts });
            anims.push(a);
            return a;
        };
        const lineOne = [...title.querySelectorAll(`.${styles.lnOne} .${styles.w}`)];
        const slotWords = [...title.querySelectorAll(`.${styles.slot} .${styles.w}`)];
        const ticks = [...title.querySelectorAll(`.${styles.tick}`)];
        const on = (el) => el.classList.add(styles.on);
        const off = (el) => el.classList.remove(styles.on);

        let done = false;
        const finish = () => {
            if (done) return;
            done = true;
            timers.forEach(clearTimeout);
            anims.forEach((a) => { try { a.cancel(); } catch (e) { } });
            ticks.forEach(off);
            setIntro(false);
        };
        // Failsafe: whatever happens with the font or video, the screen never sticks
        const failsafe = setTimeout(finish, 6500);

        const run = () => {
            lineOne.forEach((w, i) => at(350 + i * 200, () => on(w)));
            const T0 = 350 + lineOne.length * 200 + 250;
            const STEP = 200;
            ticks.forEach((t, i) => at(T0 + i * STEP, () => {
                if (ticks[i - 1]) off(ticks[i - 1]);
                on(t);
            }));
            const T1 = T0 + ticks.length * STEP;
            at(T1, () => {
                if (ticks.length) off(ticks[ticks.length - 1]);
                slotWords.forEach(on);
            });
            at(T1 + 150, () => {
                const wipe = play(stage, [
                    { opacity: 1, clipPath: 'inset(100% 0 0 0)' },
                    { opacity: 1, clipPath: `inset(${filmCut(sectionRef.current)}px 0 0 0)` },
                ], { duration: 1000 * k });
                play(subRef.current, RISE, { duration: 800 * k, delay: 250 * k });
                play(ctaRef.current, RISE, { duration: 800 * k, delay: 370 * k });
                play(qrRef.current, RISE, { duration: 800 * k, delay: 610 * k });
                const afterWipe = () => {
                    clearTimeout(failsafe);
                    play(labelRef.current, RISE, { duration: 500 * k });
                    setTimeout(finish, 700 * k);
                };
                if (wipe && wipe.finished) wipe.finished.then(afterWipe).catch(finish);
                else finish();
            });
        };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();

        return () => {
            clearTimeout(failsafe);
            timers.forEach(clearTimeout);
            anims.forEach((a) => { try { a.cancel(); } catch (e) { } });
        };
    }, []);

    // Scroll: the black top rolls away (--nk-cut 43% → 0 over 75% of a screen) while the
    // label, buttons and QR dissolve (--nk-fade 0 → 1 from 300px to ~97% of a screen)
    useEffect(() => {
        const section = sectionRef.current;
        const stage = stageRef.current;
        const first = firstRef.current;
        if (!section || !stage || !first) return;
        let frame = null;
        const update = () => {
            frame = null;
            const vh = window.innerHeight;
            section.style.setProperty('--nk-offset', `${section.getBoundingClientRect().top + window.scrollY}px`);
            stage.style.setProperty('--nk-cut', `${filmCut(section).toFixed(1)}px`);
            const fadeSpan = Math.max(200, vh * 0.97 - 300);
            first.style.setProperty('--nk-fade', clamp01((window.scrollY - 300) / fadeSpan).toFixed(3));
        };
        const onScroll = () => { if (frame === null) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (frame !== null) cancelAnimationFrame(frame);
        };
    }, []);

    // Manifesto: words slide up out of their masks once it reaches 82% of the viewport
    useEffect(() => {
        const el = manifestoRef.current;
        if (!el) return;
        if (!('IntersectionObserver' in window)) {
            setManifestoOn(true);
            return;
        }
        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setManifestoOn(true);
                io.disconnect();
            }
        }, { rootMargin: '0px 0px -18% 0px' });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const renderWords = (words) => words.map((word, i) => (
        <React.Fragment key={i}>
            <span className={styles.w}>{word}</span>{i < words.length - 1 ? ' ' : ''}
        </React.Fragment>
    ));

    return (
        <section className={`${styles.nk} ${intro ? styles.intro : ''}`} id="film" ref={sectionRef}>
            <div className={styles.stage} ref={stageRef}>
                {heroVideo && (
                    <LazyVideo
                        key={heroVideo}
                        className={styles.video}
                        src={heroVideo}
                        poster={heroPoster}
                        loop
                        rootMargin="0px"
                        aria-label="Superbae app film"
                    />
                )}
                <div className={styles.veil} aria-hidden="true" />
            </div>

            <div className={styles.copy}>
                <div className={styles.first} ref={firstRef}>
                    <p className={styles.label} ref={labelRef}>
                        Superbae · Your planner, journal and goals in one place.
                    </p>
                    <h1 className={styles.title} ref={titleRef}>
                        <span className={`${styles.ln} ${styles.lnOne}`}>{renderWords(LINE_ONE)}</span>
                        <span className={`${styles.ln} ${styles.slot}`}>
                            {renderWords(LINE_TWO)}
                            {TICKS.map((t) => (
                                <span key={t} className={styles.tick} aria-hidden="true">{t}</span>
                            ))}
                        </span>
                    </h1>
                    <p className={styles.sub} ref={subRef}>*even the little things.</p>
                    <div className={styles.cta} ref={ctaRef}>
                        <a className={`${styles.btn} ${styles.btnSolid}`} href={APP_STORE_URL} onClick={ask('ios', APP_STORE_URL)}>
                            <svg className={styles.btnIcon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
                            </svg>
                            <span>Download on iOS</span>
                        </a>
                        <a className={`${styles.btn} ${styles.btnSolid}`} href={PLAY_STORE_URL} onClick={ask('android', PLAY_STORE_URL)}>
                            <svg className={styles.btnIcon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                                <path d="M3.6 1.8c-.3.3-.5.8-.5 1.4v17.6c0 .6.2 1.1.5 1.4l.1.1 9.9-9.9v-.2L3.7 1.7l-.1.1Zm13.3 13.4-3.3-3.3v-.2l3.3-3.3.1.1 3.9 2.2c1.1.6 1.1 1.7 0 2.3l-3.9 2.2h-.1Zm-.1.1L13.4 12l-9.8 9.8c.4.4 1 .4 1.7.1l11.5-6.6Zm0-6.6L5.3 2.1c-.7-.4-1.3-.3-1.7.1l9.8 9.8 3.4-3.3Z" />
                            </svg>
                            <span>Download on Android</span>
                        </a>
                        <a className={`${styles.btn} ${styles.btnGhost}`} href="#me">
                            <span>See what’s inside</span>
                        </a>
                    </div>
                    {lead && <AppLeadModal platform={lead.platform} storeUrl={lead.storeUrl} onClose={closeLead} />}
                    {/* QR code goes here once the store link is ready */}
                    {/* <div className={styles.qr} ref={qrRef} aria-hidden="true">
                        <div className={styles.qrSlot} />
                    </div> */}
                </div>

                <p className={`${styles.manifesto} ${manifestoOn ? styles.manifestoOn : ''}`} ref={manifestoRef}>
                    {MANIFESTO.split(' ').map((word, i) => (
                        <React.Fragment key={i}>
                            <span className={styles.mword}>
                                <span style={{ transitionDelay: `${i * 0.02}s` }}>{word}</span>
                            </span>{' '}
                        </React.Fragment>
                    ))}
                </p>
            </div>
        </section>
    );
}
