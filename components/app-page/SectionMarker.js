import React from 'react';
import styles from './SectionMarker.module.css';

// Feature label that sits right above each section's main heading ("02 — Trackers"), so a viewer
// always knows which feature they're in. Numbers match the ones in FeatureNav, and
// `data-feature-start` lets FeatureNav jump to (and highlight from) here.
// `dark` for a dark section; `center` when the heading below is centred.
export default function SectionMarker({ id, index, title, dark = false, center = false }) {
    const num = String(index + 1).padStart(2, '0');

    return (
        <p
            className={`${styles.marker} ${dark ? styles.dark : ''} ${center ? styles.center : ''}`}
            data-feature-start={id}
        >
            <span className={styles.num} aria-hidden="true">{num}</span>
            <span className={styles.rule} aria-hidden="true" />
            <span className={styles.name}>{title}</span>
        </p>
    );
}
