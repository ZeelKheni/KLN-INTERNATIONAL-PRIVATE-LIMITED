import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { worldOf } from '@/lib/worlds';
import { calm } from '@/lib/scroll';
import { Headline } from './Reveal';

const STEPS = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 20000];
const GRAINS = [ // size of one piece in px, colour of the pile below the pieces
    { name: 'Cumin Seeds', label: 'Cumin', size: 34 }, { name: 'Coriander Seeds', label: 'Coriander', size: 26 },
    { name: 'Green Cardamom', label: 'Cardamom', size: 44 }, { name: 'Groundnut in Shell', label: 'Groundnut', size: 56 },
    { name: 'White Sesame Seeds', label: 'Sesame', size: 22 },
];
const show = (kg) => (kg < 1000 ? `${kg} kg` : `${(kg / 1000).toLocaleString('en')} ${kg === 1000 ? 'tonne' : 'tonnes'}`);

// Grains fall on a height map: each one lands on the pile and rolls down where the slope is too steep.
const usePile = (canvas, grain, level) => {
    const state = useRef(null);
    useEffect(() => {
        const cv = canvas.current;
        const ctx = cv.getContext('2d');
        const world = worldOf(grain.name);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let W, H, floor, layer, lctx, heights, frame, live = [], count = 0, visible = false, sprites = [];
        const COL = 6;

        const reset = () => {
            W = cv.clientWidth; H = cv.clientHeight; floor = H + 8;
            cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            layer = document.createElement('canvas'); layer.width = cv.width; layer.height = cv.height; lctx = layer.getContext('2d'); lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            heights = new Float32Array(Math.ceil(W / COL) + 1); live = []; count = 0;
        };
        const target = () => {
            const full = (W * Math.min(H, 900) * 0.8) / (grain.size * grain.size * 0.2);
            return Math.min(3000, Math.round(6 + full * ((state.current + 1) / STEPS.length) ** 2.1));
        };
        const paint = (c, g) => {
            const img = sprites[g.k];
            if (!img) return;
            c.save(); c.translate(g.x, g.y); c.rotate(g.a); c.drawImage(img, -g.s / 2, -g.s / 2, g.s, g.s); c.restore();
        };
        const settle = (g) => {
            const wide = Math.max(1, Math.round((g.s * 0.3) / COL));
            let c = Math.max(wide, Math.min(heights.length - 1 - wide, Math.round(g.x / COL)));
            for (let n = 0; n < 60; n++) {
                const l = heights[Math.max(0, c - wide)], r = heights[Math.min(heights.length - 1, c + wide)], here = heights[c], slope = g.s * 0.2;
                if (here - l > slope && l <= r && c > wide) c -= 1; else if (here - r > slope && c < heights.length - 1 - wide) c += 1; else break;
            }
            if (c <= wide || c >= heights.length - 1 - wide) return; // rolled off the screen
            g.x = c * COL; g.y = floor - heights[c] - g.s * 0.14;
            for (let d = -wide; d <= wide; d++) if (heights[c + d] !== undefined) heights[c + d] += g.s * 0.17 * (1 - Math.abs(d) / (wide + 1)) * 1.25;
            paint(lctx, g);
        };
        const make = () => {
            const s = grain.size * (0.85 + Math.random() * 0.3) * (W < 600 ? 0.8 : 1);
            const spread = W * (0.1 + 0.34 * ((state.current + 1) / STEPS.length));
            return { x: (W / 2) + (Math.random() + Math.random() + Math.random() - 1.5) * spread * 1.3, y: -40 - Math.random() * 160, v: 3 + Math.random() * 3, a: Math.random() * 6.3, w: (Math.random() - 0.5) * 0.2, s, k: Math.floor(Math.random() * sprites.length) };
        };
        const tick = () => {
            frame = null;
            const t = target();
            if (count > t * 1.02 + 3) { reset(); }
            const missing = t - count;
            for (let i = 0; i < Math.min(missing, Math.max(2, Math.ceil(t / 75))); i++) { live.push(make()); count++; }
            ctx.clearRect(0, 0, W, H); ctx.drawImage(layer, 0, 0, W, H);
            live = live.filter((g) => {
                g.v += 0.62; g.y += g.v; g.a += g.w;
                const c = Math.max(0, Math.min(heights.length - 1, Math.round(g.x / COL)));
                if (g.y >= floor - heights[c]) { settle(g); return false; }
                paint(ctx, g); return true;
            });
            if (visible && (live.length || count !== target())) frame = requestAnimationFrame(tick);
            else { ctx.clearRect(0, 0, W, H); ctx.drawImage(layer, 0, 0, W, H); }
        };
        const instant = () => { reset(); for (let t = target(); count < t; count++) settle(make()); ctx.clearRect(0, 0, W, H); ctx.drawImage(layer, 0, 0, W, H); };
        const wake = () => { if (!visible || !sprites.length) return; if (calm()) instant(); else if (!frame) frame = requestAnimationFrame(tick); };
        cv.wake = wake;

        let alive = true;
        reset();
        Promise.all(world.pieces.slice(0, 3).map((src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; })))
            .then((list) => { if (alive) { sprites = list.filter(Boolean); wake(); } });
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { threshold: 0.15 });
        io.observe(cv);
        let width = cv.clientWidth;
        const onResize = () => { if (cv.clientWidth !== width) { width = cv.clientWidth; reset(); wake(); } };
        window.addEventListener('resize', onResize);
        return () => { alive = false; io.disconnect(); window.removeEventListener('resize', onResize); if (frame) cancelAnimationFrame(frame); };
    }, [canvas, grain]);

    useEffect(() => { state.current = level; canvas.current?.wake?.(); }, [level, canvas]);
    if (state.current === null) state.current = level;
};

const Amount = () => {
    const [level, setLevel] = useState(6);
    const [grain, setGrain] = useState(GRAINS[0]);
    const canvas = useRef(null);
    const w = worldOf(grain.name);
    usePile(canvas, grain, level);

    return (
        <section className="relative overflow-hidden transition-colors duration-700" style={{ background: w.bg, color: w.text }}>
            <div className="max-w-[1400px] mx-auto lg:grid lg:grid-cols-[1.1fr_1fr] lg:min-h-[max(100svh,600px)]">
            <div className="px-5 sm:px-8 lg:pl-10 lg:pr-4 pt-20 pb-10 lg:py-[7svh] lg:self-center">
                <Headline colour={w.title} className="text-[clamp(2.6rem,5.4vw,5.2rem)] lg:text-[min(4.6vw,9.5svh,5rem)]">How much do you need?</Headline>
                <p className="mt-4 text-xl sm:text-2xl max-w-xl">We have no minimum order. Five kilos to test, or a full container.</p>

                <div className="mt-8 lg:mt-[4svh] max-w-xl">
                    <div className="flex flex-wrap gap-2 mb-5 lg:mb-[2.5svh]">
                        {GRAINS.map((g) => (
                            <button key={g.name} onClick={() => setGrain(g)} aria-pressed={g === grain} className="min-h-[44px] px-4 rounded-full font-semibold transition-all" style={g === grain ? { background: w.title, color: w.bg } : { boxShadow: 'inset 0 0 0 2px currentColor' }}>{g.label}</button>
                        ))}
                    </div>
                    <output className="display block text-[clamp(3rem,9vw,5.6rem)] lg:text-[min(6vw,11svh,5.6rem)]" style={{ color: w.title }}>{show(STEPS[level])}</output>
                    <input type="range" className="amount mt-2" min="0" max={STEPS.length - 1} value={level} onChange={(e) => setLevel(+e.target.value)} aria-label="Quantity" aria-valuetext={show(STEPS[level])} />
                    <Link to={`/contact?product=${encodeURIComponent(grain.name)}&quantity=${encodeURIComponent(show(STEPS[level]))}#inquiry`} className="btn mt-5" style={{ '--b': w.title, '--c': w.bg, '--h': w.text, '--hc': w.bg }}>
                        Ask for {show(STEPS[level])} of {grain.label.toLowerCase()} <ArrowRight size={20} />
                    </Link>
                </div>
            </div>
            <div className="relative h-[42svh] lg:h-auto"><canvas ref={canvas} aria-hidden="true" className="absolute inset-0 w-full h-full" /></div>
            </div>
        </section>
    );
};

export default Amount;
