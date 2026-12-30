import { useEffect, useRef } from 'react';
import Fit from './Fit';
import { calm } from '@/lib/scroll';

// Photographs cut out and laid one behind the other. Each layer moves by its own distance with the mouse and with
// scrolling, so the flat pictures get depth. On phones, where there is no mouse, the view drifts slowly by itself.
const Depth = ({ world, alt }) => {
    const box = useRef(null);
    useEffect(() => {
        if (calm()) return undefined;
        const el = box.current, stage = el.closest('[data-depth]') || el; let frame = 0, timer = 0, n = 0;
        const place = () => { frame = 0; const r = stage.getBoundingClientRect(); if (r.bottom > 0) stage.style.setProperty('--sy', Math.max(0, Math.min(1, -r.top / Math.max(r.height, 1))).toFixed(3)); };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(place); };
        window.addEventListener('scroll', onScroll, { passive: true });
        if (window.matchMedia('(hover: none)').matches) {
            stage.style.setProperty('--ease', '2.4s ease-in-out');
            const drift = () => { if (document.hidden) return; n += 1; stage.style.setProperty('--mx', (Math.sin(n * 1.9) * 0.8).toFixed(2)); stage.style.setProperty('--my', (Math.cos(n * 1.3) * 0.5).toFixed(2)); };
            timer = setInterval(drift, 2300);
        }
        return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); clearInterval(timer); };
    }, []);
    const { b, m, f } = world.layers;
    return (
        <div ref={box} className="depth">
            <div className="depth-shade" aria-hidden="true" />
            {b && <div className="depth-b"><Fit src={b} align="end" loading="eager" /></div>}
            <div className="depth-m"><Fit src={m} alt={alt} align="end" loading="eager" fetchpriority="high" /></div>
            {f && <div className="depth-f"><Fit src={f} align="end" loading="eager" /></div>}
        </div>
    );
};

export default Depth;
