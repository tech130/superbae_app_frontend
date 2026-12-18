import React, { useState } from 'react';
import styles from './PricingSection.module.css';
import CompareTable from './CompareTable';

// TODO: point at the real store listing / checkout once the app is published (same as the download section)
const FREE_URL = '#download';
const PRO_URL = '#download';

// Plans and copy follow the in-app paywall ("Welcome to SuperBae Era.")
const FREE = {
    name: 'Free Plan',
    badge: 'Free',
    text: 'Everything you need to start, free forever, plus 14 days of Pro to try it all.',
    cta: 'Start free',
    features: [
        { icon: 'check', text: '14-day free trial of every Pro feature' },
        { icon: 'check', text: 'All trackers: period, mood, water, sleep, expenses and more' },
        { icon: 'check', text: 'Join clubs, post and plan meetups with your people' },
        { icon: 'check', text: '5 free journal entries: text, voice or video' },
    ],
    footnote: 'Want more journal entries? Subscribe to Pro for unlimited journaling.',
};

const PRO = {
    name: 'Pro Plan',
    badge: 'Best value',
    label: 'Annual pro plan',
    price: '₹2,999',
    per: '/year',
    was: '₹4,999 / year',
    cta: 'Go pro plan',
    features: [
        { icon: '👩', text: 'More ways to discover yourself' },
        { icon: '📘', text: 'Make every journal entry count' },
        { icon: '💡', text: 'Deeper insights into your wellness' },
        { icon: '👕', text: 'More styling magic with Ara AI' },
        { icon: '🧡', text: 'Make your special moments memorable' },
    ],
};

// TODO: confirm these answers with the product team before launch
const FAQS = [
    {
        q: 'What do I get on the Free Plan?',
        a: 'A 14-day free trial of Pro, every tracker, clubs, and 5 free journal entries. When you want more journal entries, subscribe to Pro.',
    },
    {
        q: 'What does the Pro Plan add?',
        a: 'More ways to discover yourself, more from every journal entry, deeper insights into your wellness, more styling magic with Ara AI, and ways to make your special moments memorable.',
    },
    {
        q: 'How much is Pro?',
        a: 'The annual Pro plan is ₹2,999 a year, down from ₹4,999 a year.',
    },
];

function ProFeatures({ items }) {
    return (
        <ul className={styles.proFeatures}>
            {items.map((item) => (
                <li key={item.text}>
                    <span className={styles.featIcon} aria-hidden="true">{item.icon}</span>
                    <span>{item.text}</span>
                </li>
            ))}
        </ul>
    );
}

function Faq() {
    const [open, setOpen] = useState(null);

    return (
        <div className={styles.faq}>
            <div className={styles.faqHead}>
                <p className={styles.tag}>FAQ</p>
                <h2 className={styles.faqTitle}>Good questions.</h2>
            </div>
            <ul className={styles.faqList}>
                {FAQS.map((f, i) => {
                    const isOpen = open === i;
                    return (
                        <li key={f.q} className={`${styles.faqItem} ${isOpen ? styles.faqOpen : ''}`}>
                            <button
                                type="button"
                                className={styles.faqQ}
                                aria-expanded={isOpen}
                                aria-controls={`faq-${i}`}
                                onClick={() => setOpen(isOpen ? null : i)}
                            >
                                {f.q}
                                <span className={styles.plus} aria-hidden="true" />
                            </button>
                            <div className={styles.faqA} id={`faq-${i}`} role="region">
                                <div>
                                    <p>{f.a}</p>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export default function PricingSection() {
    return (
        <section className={styles.section} id="pricing">
            <div className={styles.head}>
                <p className={styles.tag}>Pricing</p>
                <h2 className={styles.title}>
                    <span>Welcome to</span>
                    <br />
                    <span className={styles.titleSoft}>SuperBae Era.</span>
                </h2>
                <p className={styles.note}>
                    Start free <span className={styles.noteBadge}>Pro from {PRO.price}{PRO.per}</span>
                </p>
            </div>

            <div className={styles.plans}>
                <div className={styles.plan}>
                    <div className={styles.planTop}>
                        <h3 className={styles.planName}>{FREE.name}</h3>
                        <span className={styles.planTag}>{FREE.badge}</span>
                    </div>
                    <p className={styles.freeText}>{FREE.text}</p>
                    <ul className={styles.freeList}>
                        {FREE.features.map((f) => (
                            <li key={f.text}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                                <span>{f.text}</span>
                            </li>
                        ))}
                    </ul>
                    <p className={styles.freeFoot}>{FREE.footnote}</p>
                    <p className={styles.price}>₹0</p>
                    <a className={`${styles.btn} ${styles.btnGhost}`} href={FREE_URL}>{FREE.cta}</a>
                </div>

                <div className={`${styles.plan} ${styles.planPro}`}>
                    <div className={styles.planTop}>
                        <h3 className={`${styles.planName}`}>{PRO.name}</h3>
                        <span className={`${styles.planTag} ${styles.planTagPro}`}>{PRO.badge}</span>
                    </div>
                    <ProFeatures items={PRO.features} />
                    <div className={styles.proPrice}>
                        <span className={styles.proLabel}>{PRO.label}</span>
                        <p className={styles.proAmount}>
                            <strong>{PRO.price}{PRO.per}</strong>
                            <s>{PRO.was}</s>
                        </p>
                    </div>
                    <a className={`${styles.btn} ${styles.btnSolid}`} href={PRO_URL}>{PRO.cta}</a>
                </div>
            </div>

            {/* <CompareTable /> */}

            <Faq />
        </section>
    );
}
