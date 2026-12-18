import React, { useEffect, useState } from 'react';
import { scrollToY } from './smoothScroll';
import styles from './StickyCta.module.css';

// Floating price card pinned to the bottom of the screen during the feature tour.
// It shows once the first feature section reaches the screen and slides away at the download
// section at the end of the page, which has its own buttons.
const PLAN = {
    label: 'Annual pro plan',
    price: '₹2,999',
    per: 'year',
    cta: 'Go Pro',
    target: 'pricing',
    note: 'Was ₹4,999 / year · Free plan also available',
};
const START_ID = 'me';
// APP site: the card stays through pricing ("Welcome to SuperBae Era") and only slides away at the
// end of the page, the download section (it used to hide at pricing too).
const END_IDS = ['download'];

export default function StickyCta() {
    const [show, setShow] = useState(false);

    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const start = document.getElementById(START_ID);
            const ends = END_IDS.map((id) => document.getElementById(id)).filter(Boolean);
            const vh = window.innerHeight;
            const started = start ? start.getBoundingClientRect().top < vh * 0.6 : false;
            const ended = ends.some((el) => el.getBoundingClientRect().top < vh * 0.85);
            setShow(started && !ended);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);

    // Lets the chat button move out of the way while this bar is on screen.
    useEffect(() => {
        document.body.classList.toggle('sticky-cta-on', show);
        return () => document.body.classList.remove('sticky-cta-on');
    }, [show]);

    const go = (e) => {
        const target = document.getElementById(PLAN.target);
        if (!target) return;
        e.preventDefault();
        scrollToY(target.getBoundingClientRect().top + window.scrollY);
    };

    return (
        <aside className={`${styles.bar} ${show ? styles.on : ''}`} aria-label="Get Superbae" aria-hidden={!show}>
            <div className={styles.card}>
                <div className={styles.row}>
                    <div className={styles.plan}>
                        <span className={styles.label}>{PLAN.label}</span>
                        <span className={styles.price}>
                            {PLAN.price}
                            <small> /{PLAN.per}</small>
                        </span>
                    </div>
                    <a className={styles.btn} href={`#${PLAN.target}`} onClick={go} tabIndex={show ? undefined : -1}>
                        {PLAN.cta}
                    </a>
                </div>
                <p className={styles.note}>{PLAN.note}</p>
            </div>
        </aside>
    );
}
