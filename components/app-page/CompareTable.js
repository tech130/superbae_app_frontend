import React from 'react';
import styles from './CompareTable.module.css';

// Superbae vs other apps, under the pricing cards: a photo panel on the left, a two-tone heading
// and a benefits table on the right. Superbae's column sits first and gets a tinted pill.
// TODO: confirm these claims with the product team before launch
const HEADING = ['More for you.', 'See the difference.'];
const IMAGE = '/images/compare/planner.webp'; // Unsplash, free to use under the Unsplash licence
const LOGO = '/images/logo-black.svg';
const OTHER = 'Other apps';

// [benefit, Superbae, other apps]
const ROWS = [
    ['Journal, trackers, partner space and wardrobe in one app', true, false],
    ['Mood, cycle and habit tracking side by side', true, false],
    ['Every journal type, with voice notes', true, false],
    ['Outfit planner and digital wardrobe', true, false],
    ['A shared space for you and your partner', true, false],
    ['Cycle updates shared only when you choose', true, false],
    ['Reminders for birthdays and anniversaries', true, false],
    ['Free plan to get started', true, false],
    ['Pro at ₹2,999 a year, down from ₹4,999', true, false],
    ['Every future update included', true, false],
];

const Tick = () => (
    <svg className={styles.icon} viewBox="0 0 20 20" aria-label="Yes" role="img">
        <path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const Cross = () => (
    <svg className={styles.icon} viewBox="0 0 20 20" aria-label="No" role="img">
        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
);

const Value = ({ value }) => (value ? <Tick /> : <Cross />);

export default function CompareTable() {
    return (
        <div className={styles.panel}>
            <div className={styles.media} aria-hidden="true">
                <img src={IMAGE} alt="" loading="lazy" />
                <svg className={styles.swoosh} viewBox="0 0 520 720" preserveAspectRatio="xMidYMid slice">
                    <path d="M-40 200C110 190 175 330 150 470C130 585 40 640 0 590C-45 535 40 440 210 400C350 365 450 300 560 200" />
                </svg>
            </div>

            <div className={styles.content}>
                <h3 className={styles.title}>
                    <span className={styles.titleSoft}>{HEADING[0]}</span>
                    <span>{HEADING[1]}</span>
                </h3>

                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th scope="col" className={styles.headFeature}>Benefits</th>
                            <th scope="col" className={styles.headPlan}>
                                <img className={styles.logo} src={LOGO} alt="Superbae" />
                            </th>
                            <th scope="col" className={styles.headPlan}>{OTHER}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ROWS.map(([label, ours, theirs]) => (
                            <tr key={label} className={styles.row}>
                                <th scope="row" className={styles.feature}>{label}</th>
                                <td className={styles.cell}>
                                    <span className={styles.pill}><Value value={ours} /></span>
                                </td>
                                <td className={styles.cell}>
                                    <Value value={theirs} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
