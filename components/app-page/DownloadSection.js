import React, { useCallback, useState } from 'react';
import AppLeadModal from './AppLeadModal';
import styles from './DownloadSection.module.css';

// Google Play is live; the App Store link replaces '#' once that listing is public (same links as the hero)
const APP_STORE_URL = '#';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.supergirl.app';

// Home-screen tiles in the phone mock; each links back to its section of the tour
const TILES = [
    { id: 'me', label: 'Me', emoji: '🌸', bg: 'var(--sb-lilac)' },
    { id: 'trackers', label: 'Trackers', emoji: '📈', bg: 'var(--sb-mint)' },
    { id: 'journal', label: 'Journal', emoji: '📓', bg: 'var(--sb-butter)' },
    { id: 'partner', label: 'Partner', emoji: '💞', bg: 'var(--sb-blush)' },
    { id: 'wardrobe', label: 'Wardrobe', emoji: '👗', bg: 'var(--sb-sky)' },
];

// Little "notifications" floating around the phone, one per feature
const FLOATS = [
    { text: '12-day streak', emoji: '🔥', pos: 'f1' },
    { text: 'Voice note saved', emoji: '🎙️', pos: 'f2' },
    { text: 'Aarav sent a love note', emoji: '💌', pos: 'f3' },
    { text: 'Outfit planned for Sat', emoji: '👗', pos: 'f4' },
];

const AppleIcon = () => (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
);

const PlayIcon = () => (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M3.6 1.8c-.3.3-.5.8-.5 1.4v17.6c0 .6.2 1.1.5 1.4l.1.1 9.9-9.9v-.2L3.7 1.7l-.1.1Zm13.3 13.4-3.3-3.3v-.2l3.3-3.3.1.1 3.9 2.2c1.1.6 1.1 1.7 0 2.3l-3.9 2.2h-.1Zm-.1.1L13.4 12l-9.8 9.8c.4.4 1 .4 1.7.1l11.5-6.6Zm0-6.6L5.3 2.1c-.7-.4-1.3-.3-1.7.1l9.8 9.8 3.4-3.3Z" />
    </svg>
);

export default function DownloadSection() {
    // Tapping a store button first asks for a name and email (saved as an app download lead)
    const [lead, setLead] = useState(null);
    const closeLead = useCallback(() => setLead(null), []);
    const ask = (platform, storeUrl) => (e) => {
        e.preventDefault();
        setLead({ platform, storeUrl });
    };

    return (
        <section className={styles.section} id="download">
            <div className={styles.panel}>
                <div className={styles.copy}>
                    <p className={styles.tag}>Get the app</p>
                    <h2 className={styles.title}>Your whole life, beautifully organised.</h2>
                    <p className={styles.text}>
                        Plan, track, write and dress, all from one app on your iPhone or Android. Try everything free for 14 days,
                        then keep it for life with a one-time ₹2,500.
                    </p>

                    <div className={styles.ctas}>
                        <a className={styles.store} href={APP_STORE_URL} onClick={ask('ios', APP_STORE_URL)}>
                            <AppleIcon />
                            <span>
                                <small>Download on the</small>
                                App Store
                            </span>
                        </a>
                        <a className={styles.store} href={PLAY_STORE_URL} onClick={ask('android', PLAY_STORE_URL)}>
                            <PlayIcon />
                            <span>
                                <small>Get it on</small>
                                Google Play
                            </span>
                        </a>
                        <div className={styles.qrCard}>
                            <img
                                src="/images/bannerbackground/qr_code.png"
                                alt="Scan to download"
                                className={styles.qr}
                            />
                            <span>Scan to<br />download</span>
                        </div>
                    </div>

                    <p className={styles.search}>
                        On Android? Open Google Play and search <strong>“Super Bae”</strong>
                    </p>

                    <ul className={styles.proof}>
                        <li><strong>14 days</strong> free</li>
                        <li><strong>5</strong> spaces in one app</li>
                        <li><strong>Private</strong> by default</li>
                    </ul>
                </div>

                <div className={styles.visual}>
                    <div className={styles.phone}>
                        <div className={styles.notch} aria-hidden="true" />
                        <div className={styles.screen}>
                            <p className={styles.greet}>
                                Good morning,<br /><strong>Ananya ✨</strong>
                            </p>
                            <div className={styles.today}>
                                <span>Today</span>
                                <strong>3 of 5 habits done</strong>
                                <i className={styles.bar}><b style={{ width: '60%' }} /></i>
                            </div>
                            <div className={styles.tiles}>
                                {TILES.map((t) => (
                                    <a key={t.id} href={`#${t.id}`} className={styles.tile} style={{ background: t.bg }}>
                                        <span className={styles.tileEmoji} aria-hidden="true">{t.emoji}</span>
                                        {t.label}
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>

                    {FLOATS.map((f) => (
                        <div key={f.text} className={`${styles.float} ${styles[f.pos]}`} aria-hidden="true">
                            <span className={styles.floatEmoji}>{f.emoji}</span>
                            {f.text}
                        </div>
                    ))}
                </div>
            </div>
            {lead && <AppLeadModal platform={lead.platform} storeUrl={lead.storeUrl} onClose={closeLead} />}
        </section>
    );
}
