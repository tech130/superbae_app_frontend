import React, { forwardRef, useEffect, useRef, useState } from "react";

// A muted, looping background <video> that only downloads once it is near the viewport and
// pauses while scrolled away, so videos further down a page don't compete with the content
// the visitor is looking at (or keep re-downloading a large looping file off-screen).
const LazyVideo = forwardRef(function LazyVideo({ src, autoPlay = true, rootMargin = "300px", ...rest }, ref) {
    const innerRef = useRef(null);
    const [near, setNear] = useState(false);

    const setRefs = (el) => {
        innerRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
    };

    useEffect(() => {
        const el = innerRef.current;
        if (!el) return undefined;
        if (typeof IntersectionObserver === "undefined") {
            setNear(true);
            return undefined;
        }
        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setNear(true);
                if (autoPlay && el.paused) {
                    const p = el.play();
                    if (p && p.catch) p.catch(() => { });
                }
            } else if (!el.paused) {
                el.pause();
            }
        }, { rootMargin });
        io.observe(el);
        return () => io.disconnect();
    }, [autoPlay, rootMargin]);

    return (
        <video
            ref={setRefs}
            src={near ? src : undefined}
            autoPlay={near && autoPlay}
            preload={near ? "auto" : "none"}
            muted
            playsInline
            {...rest}
        />
    );
});

export default LazyVideo;
