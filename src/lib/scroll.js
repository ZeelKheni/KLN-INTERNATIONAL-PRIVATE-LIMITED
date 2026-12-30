import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis = null;
export const startSmoothScroll = () => {
    if (lenis || calm()) return;
    lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis?.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
};
export const scrollTo = (target, options = {}) => {
    if (lenis) lenis.scrollTo(target, options);
    else if (target === 0) window.scrollTo(0, 0);
    else target?.scrollIntoView?.({ behavior: calm() ? 'auto' : 'smooth' });
};
export const lockScroll = (locked) => (locked ? lenis?.stop() : lenis?.start());
export { gsap, ScrollTrigger };
