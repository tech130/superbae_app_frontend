import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import urls from '../../apiService/urls';
import { apiError, useApi } from '../features/shared';
import styles from './AppLeadModal.module.css';

const STORE_NAMES = { ios: 'App Store', android: 'Google Play' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A real store page, not the "#" placeholder used until the app is published
const isLive = (url) => /^https?:\/\//.test(url || '');

// Asks for a name and email before sending the visitor to the App Store or Google Play
export default function AppLeadModal({ platform, storeUrl, onClose }) {
    const api = useApi();
    // The form always starts empty and is cleared once saved
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(null);
    const box = useRef(null);
    const store = STORE_NAMES[platform];

    useEffect(() => {
        const first = box.current && box.current.querySelector('input');
        if (first) first.focus();
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = overflow;
        };
    }, []);

    const submit = (e) => {
        e.preventDefault();
        const cleanName = name.trim();
        const cleanEmail = email.trim();
        if (cleanName.length < 2) return setError('Please enter your name.');
        if (!EMAIL.test(cleanEmail)) return setError('Please enter a valid email address.');
        setError('');
        setBusy(true);
        api.post(urls.appLeads, { name: cleanName, email: cleanEmail, platform })
            .then(() => {
                setName('');
                setEmail('');
                setBusy(false);
                if (isLive(storeUrl)) {
                    window.location.href = storeUrl;
                } else {
                    setDone({ name: cleanName, email: cleanEmail });
                }
            })
            .catch((err) => {
                setError(apiError(err));
                setBusy(false);
            });
        return undefined;
    };

    return createPortal(
        // Closes only from its own close or Done button, never by clicking outside
        <div className={styles.overlay}>
            <div ref={box} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="app-lead-title">
                <button type="button" className={styles.close} onClick={onClose} aria-label="Close">×</button>
                {done ? (
                    <div className={styles.done} role="status">
                        <span className={styles.badge} aria-hidden="true">💌</span>
                        <h2 id="app-lead-title">Thanks, {done.name.split(' ')[0]}!</h2>
                        <p>The SuperBae app is almost here. We'll email <strong>{done.email}</strong> as soon as it's on {store}.</p>
                        <button type="button" className={styles.submit} onClick={onClose}>Done</button>
                    </div>
                ) : (
                    <form onSubmit={submit} noValidate>
                        <p className={styles.tag}>Get the app on {store}</p>
                        <h2 id="app-lead-title">Before you go, tell us who you are</h2>
                        <p className={styles.text}>We'll send your welcome tips and the 14-day free trial details to your inbox.</p>
                        <label className={styles.field}>
                            <span>Your name</span>
                            <input type="text" autoComplete="name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} placeholder="Asha" />
                        </label>
                        <label className={styles.field}>
                            <span>Email</span>
                            <input type="email" autoComplete="email" inputMode="email" value={email} maxLength={254} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" />
                        </label>
                        {error && <p className={styles.error} role="alert">{error}</p>}
                        <button type="submit" className={styles.submit} disabled={busy}>
                            {busy ? 'Saving…' : `Continue to ${store}`}
                        </button>
                        <p className={styles.fine}>We'll only use this to send you SuperBae updates. No spam.</p>
                    </form>
                )}
            </div>
        </div>,
        document.body
    );
}
