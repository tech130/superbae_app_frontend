import React from 'react';
import JournalIcon from './JournalIcons';
import styles from './JournalVoiceFeature.module.css';

// TODO: replace placeholder copy/numbers with final content
const CTA = { label: 'Start journaling', href: '#' };
const STAT = {
    title: '6+ hours of voice notes',
    sub: 'Our journalers have already turned 10,000 hours of voice into pages',
    value: '6+',
    tags: [['Voice notes', 'Photos'], ['m4a', 'mp3', 'mp4', 'jpg']],
};

// Bar heights (px) for the waveform illustrations
const WAVE_LEFT = [14, 26, 34, 18, 10, 14, 22, 30, 42, 52, 34, 22];
const WAVE_RIGHT = [22, 34, 52, 42, 30, 22, 14, 10, 18, 34, 26, 14];
const WAVE_ICON = [10, 18, 26, 14, 22, 12];

const Wave = ({ bars, className }) => (
    <span className={className} aria-hidden="true">
        {bars.map((h, i) => <i key={i} style={{ height: h }} />)}
    </span>
);

const MicLogo = () => (
    <svg className={styles.logoIcon} viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 3a13 13 0 1 1-12.4 9" stroke="#ff4d79" strokeWidth="3" strokeLinecap="round" />
        <path d="M16 29A13 13 0 0 1 3.6 12" stroke="#ffc2d1" strokeWidth="3" strokeLinecap="round" />
        <rect x="13" y="8" width="6" height="11" rx="3" fill="#111111" />
        <path d="M10 16a6 6 0 0 0 12 0M16 22v3" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const TranslateIcon = () => (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5h8M8 3v2M6 5c0 4 2.5 7 6 8M10 5c-.5 3-2.5 6-6 8" />
        <path d="M13 21l4-9 4 9M14.5 18h5" />
    </svg>
);

const SendIcon = () => (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
        <path d="M21.4 3.2 2.9 10.4c-1 .4-1 1.8.1 2.1l4.6 1.4 1.8 5.6c.3.9 1.4 1.1 2 .4l2.6-2.6 4.6 3.4c.8.6 2 .1 2.2-.9l3-14.6c.2-1.1-.9-2-1.9-1.6Zm-3.6 4.2-8.2 7.4-.3 3.2-1.3-4.3 9.4-6.2c.4-.3.7.2.4-.1Z" />
    </svg>
);

// Voice journaling highlight, shown inside the journal section's panel
export default function JournalVoiceFeature() {
    return (
        <div className={styles.feature} id="voice-journal">
            <div className={styles.stage}>
                <div className={styles.card}>
                    <div className={styles.logo}>
                        <MicLogo />
                        <span>Voice Journal</span>
                    </div>

                    <h2 className={styles.title}>
                        <span className={styles.line}>Pages from</span>
                        <span className={styles.line}>
                            voice <Wave bars={WAVE_ICON} className={styles.iconWave} /> photos{' '}
                            <svg className={styles.iconPlay} viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M6 4.5v15l13-7.5-13-7.5Z" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
                            </svg>
                        </span>
                        <span className={styles.line}>
                            little moments{' '}
                            <svg className={styles.iconHeart} viewBox="0 0 32 24" aria-hidden="true">
                                <rect width="32" height="24" rx="6" fill="#ff4d79" />
                                <path d="M16 18s-6-3.6-6-7.6A3.4 3.4 0 0 1 16 8.6a3.4 3.4 0 0 1 6 1.8c0 4-6 7.6-6 7.6Z" fill="#fff" />
                            </svg>
                        </span>
                    </h2>

                    <div className={styles.chip}>
                        <TranslateIcon />
                        <span>Also works in Hindi and Hinglish</span>
                    </div>

                    <p className={styles.text}>
                        Just talk. Superbae turns your voice notes into journal entries, sums up your day, and saves
                        photos and videos as memories.
                    </p>
                </div>

                {/* Illustration: a voice note turning into a written entry */}
                <div className={styles.side} aria-hidden="true">
                    <div className={styles.phone}>
                        <div className={styles.phoneHead}>
                            <span>Today’s entry</span>
                            <em>Tue, 21 Oct</em>
                        </div>
                        <div className={styles.voiceNote}>
                            <span className={styles.voicePlay}>▶</span>
                            <Wave bars={[8, 14, 20, 12, 18, 24, 16, 10, 18, 22, 12, 8, 14, 20, 10]} className={styles.voiceWave} />
                            <span className={styles.voiceTime}>0:42</span>
                        </div>
                        <div className={styles.arrowDown}>↓</div>
                        <div className={styles.entry}>
                            <p>
                                Finally finished the painting I started last month. Felt proud, a little tired, and
                                really happy I didn’t give up.
                            </p>
                            <div className={styles.entryTags}>
                                <span><JournalIcon name="smile" size={14} /> Proud</span>
                                <span><JournalIcon name="palette" size={14} /> Hobby</span>
                            </div>
                        </div>
                        <div className={styles.summary}>
                            <strong>Day summary</strong>
                            <span>Creative, productive, grateful</span>
                        </div>
                    </div>
                </div>

                <div className={styles.stat}>
                    <h3 className={styles.statTitle}>{STAT.title}</h3>
                    <p className={styles.statSub}>{STAT.sub}</p>
                    <div className={styles.statWave}>
                        <Wave bars={WAVE_LEFT} className={styles.bars} />
                        <span className={styles.statValue}>{STAT.value}</span>
                        <Wave bars={WAVE_RIGHT} className={styles.bars} />
                    </div>
                    {STAT.tags.map((row, i) => (
                        <div key={i} className={styles.tagRow}>
                            {row.map((t) => <span key={t} className={styles.tag}>{t}</span>)}
                        </div>
                    ))}
                </div>

                <a className={styles.cta} href={CTA.href}>
                    <span>{CTA.label}</span>
                    <SendIcon />
                </a>
            </div>
        </div>
    );
}
