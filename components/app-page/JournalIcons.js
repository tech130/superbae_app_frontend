import React from 'react';

// Line icons for the journal section (chips and the Text / Voice note / Video tabs), drawn on a
// 24px grid with a 1.8 stroke in currentColor, in place of emoji.
const PATHS = {
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </>
    ),
    smile: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" />
            <path d="M9 9.5h.01M15 9.5h.01" strokeWidth="2.6" />
        </>
    ),
    check: (
        <>
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
            <path d="m8 12.2 2.7 2.7L16.2 9" />
        </>
    ),
    moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />,
    leaf: (
        <>
            <path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15" />
            <path d="M5 19c3-4 6-7 10-9" />
        </>
    ),
    sleep: (
        <>
            <path d="M4 12h6l-6 7h6" />
            <path d="M13 5h7l-7 8h7" />
        </>
    ),
    cloud: (
        <>
            <path d="M7 16a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.6 1.5A3.3 3.3 0 0 1 17 16Z" />
            <circle cx="7" cy="20" r="1.2" />
        </>
    ),
    repeat: (
        <>
            <path d="M17 2.5 20.5 6 17 9.5" />
            <path d="M3.5 11V9.5A3.5 3.5 0 0 1 7 6h13.5" />
            <path d="M7 21.5 3.5 18 7 14.5" />
            <path d="M20.5 13v1.5A3.5 3.5 0 0 1 17 18H3.5" />
        </>
    ),
    gauge: (
        <>
            <path d="M4 17a8 8 0 1 1 16 0" />
            <path d="m12 17 4-5" />
        </>
    ),
    heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />,
    palette: (
        <>
            <path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.6-1.2-1.7-1.2-3.1 0-1 .8-1.7 1.8-1.7h2.1A4.5 4.5 0 0 0 21 10c0-3.9-4-7-9-7Z" />
            <path d="M7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01" strokeWidth="2.6" />
        </>
    ),
    pen: (
        <>
            <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16Z" />
            <path d="m13.5 6.5 4 4" />
        </>
    ),
    mic: (
        <>
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
        </>
    ),
    video: (
        <>
            <rect x="3" y="6" width="13" height="12" rx="3" />
            <path d="m16 10.5 5-3v9l-5-3" />
        </>
    ),
};

export default function JournalIcon({ name, size = 16, className = '' }) {
    const body = PATHS[name];
    if (!body) return null;
    return (
        <svg
            className={className}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            style={{ display: 'inline-block', flexShrink: 0, verticalAlign: '-0.15em' }}
        >
            {body}
        </svg>
    );
}
