import { useEffect } from 'react';
import Lenis from '@studio-freight/lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Smooth scrolling for the app page tour. Lenis eases wheel and trackpad input so the page glides
// to a stop instead of jumping in steps; touch keeps the device's own scrolling. It moves the real
// window scroll, so the sticky bar, IntersectionObservers and ScrollTrigger keep working as before.
// GSAP's ticker drives it so the scrubbed Partner animations move in the same frame as the page.
let lenis = null;

// Jumps between features: gentle start, quick middle, soft landing
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function useSmoothScroll() {
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        gsap.registerPlugin(ScrollTrigger);
        // Scroll areas inside the page (modal content, menus) keep their own native scrolling
        const instance = new Lenis({ allowNestedScroll: true });
        const raf = (time) => instance.raf(time * 1000);
        instance.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
        lenis = instance;

        return () => {
            gsap.ticker.remove(raf);
            gsap.ticker.lagSmoothing(500, 33); // GSAP's defaults
            instance.destroy();
            lenis = null;
        };
    }, []);
}

// Glides the window to `y`: through Lenis when it is running, natively otherwise
export function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.2, easing: easeInOutCubic });
    else window.scrollTo({ top: y, behavior: 'smooth' });
}
