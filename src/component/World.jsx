import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Places for the flying pieces: x and y in % of the stage, size in vmin, depth for the mouse movement, blur in px.
// They stay inside the box of the bowl, so they never cover words.
const STAGE = [
    { x: 1, y: 24, s: 12, d: 16, b: 0, r: -18 }, { x: 85, y: 18, s: 11, d: 16, b: 0, r: 24 },
    { x: 6, y: 68, s: 9, d: 12, b: 0, r: 40 }, { x: 86, y: 66, s: 9, d: 14, b: 0, r: -30 },
    { x: 18, y: 14, s: 6, d: 10, b: 0, r: 80 }, { x: 73, y: 12, s: 6, d: 10, b: 0, r: 120 },
];

// The letters have different widths: this keeps every name inside the screen.
const WIDE = { M: 1.06, W: 1.1, I: 0.46, ' ': 0.3, 1: 0.55, J: 0.6, E: 0.72, L: 0.72, F: 0.7, S: 0.62, T: 0.74 };
const widthOf = (letters) => letters.reduce((sum, l) => sum + (WIDE[l] || 0.84), 0);

const ease = [0.16, 1, 0.3, 1];

// Size of the giant word: as wide as the screen allows, but never higher than 30% of it
export const nameSize = (text) => `min(${120 / Math.max(widthOf([...text.toUpperCase()]), 4.2)}vw, 30svh)`;

export const BigName = ({ text, colour, className = '', delay = 0, tag: Tag = 'div' }) => {
    const letters = [...text.toUpperCase()];
    return (
        <Tag aria-label={text} className={`display whitespace-nowrap flex justify-center ${className}`} style={{ color: colour, fontSize: nameSize(text) }}>
            {letters.map((l, i) => (
                <span key={i} aria-hidden="true" className="inline-block overflow-hidden" style={{ padding: '.06em 0 .04em' }}>
                    <motion.span
                        className="inline-block"
                        initial={{ y: '115%', rotate: 9 }} animate={{ y: 0, rotate: 0 }}
                        transition={{ duration: 0.95, delay: delay + i * 0.045, ease }}
                    >
                        {l === ' ' ? '\u00a0' : l}
                    </motion.span>
                </span>
            ))}
        </Tag>
    );
};

export const Pieces = ({ pieces, spots, delay = 0.25 }) => {
    const still = useReducedMotion();
    const list = useMemo(() => (pieces.length ? (spots || STAGE).map((p, i) => ({ ...p, src: pieces[i % pieces.length] })) : []), [pieces, spots]);
    return list.map((p, i) => (
        <motion.div
            key={i} aria-hidden="true" className={`absolute pointer-events-none ${i > 4 ? 'hidden sm:block' : ''}`}
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.s}vmin`, zIndex: p.b ? 30 : 5 }}
            initial={still ? false : { opacity: 0, scale: 0.2, x: `${(50 - p.x) * 0.9}vw`, y: '38vh', rotate: p.r * 4 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotate: p.r }}
            transition={{ duration: 1.35, delay: delay + i * 0.05, ease }}
        >
            <div style={{ transform: `translate3d(calc(var(--mx,0) * ${p.d}px), calc(var(--my,0) * ${p.d}px), 0)`, transition: 'transform .5s cubic-bezier(.2,.8,.2,1)' }}>
                <img src={p.src} alt="" className="floaty w-full" style={{ '--t': `${5 + (i % 4)}s`, '--d': `${-i * 0.9}s`, filter: p.b ? `blur(${p.b}px)` : 'drop-shadow(0 18px 14px rgba(0,0,0,.28))' }} />
            </div>
        </motion.div>
    ));
};

export const trackMouse = (e) => {
    if (e.pointerType === 'touch') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * -2 + 1).toFixed(3));
    e.currentTarget.style.setProperty('--my', (((e.clientY - r.top) / r.height) * -2 + 1).toFixed(3));
};
