import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { BigName, Pieces, trackMouse } from './World';
import Depth from './Depth';
import { stageVars, useFoot } from './Stage';
import { productPath, wordOf, worldOf } from '@/lib/worlds';

const NAMES = ['Turmeric Powder', 'Cumin Powder', 'Chilli Powder', 'Green Cardamom', 'Groundnut in Shell', 'Garlic Powder', 'Ripe Banana Powder'];
const TIME = 6000;
const ease = [0.16, 1, 0.3, 1];

const Words = ({ world, main }) => {
    const Tag = main ? 'h1' : 'p';
    return (
        <>
            <Tag className="display text-[1.95rem] sm:text-[2.5rem] lg:text-[clamp(1.7rem,2.5vw,2.7rem)] !leading-[1.04]">Indian spices, seeds and groundnuts in any quantity</Tag>
            <div className="mt-4 sm:mt-6">
                <Link to="/contact#inquiry" tabIndex={main ? 0 : -1} className="btn" style={{ '--b': world.title, '--c': world.bg, '--h': world.text, '--hc': world.bg }}>Ask for a quotation <ArrowRight size={20} /></Link>
            </div>
        </>
    );
};

const Hero = () => {
    const still = useReducedMotion();
    const [index, setIndex] = useState(0);
    const [from, setFrom] = useState({ x: '50%', y: '100%' });
    const [playing, setPlaying] = useState(true);
    const stage = useRef(null);
    const touch = useRef(0);
    const name = NAMES[index];
    const world = worldOf(name);
    const running = playing && !still;
    const [footRef, foot] = useFoot();

    const go = useCallback((next, event) => {
        const box = stage.current?.getBoundingClientRect();
        const b = event?.currentTarget?.getBoundingClientRect?.();
        setFrom(box && b ? { x: `${b.left + b.width / 2 - box.left}px`, y: `${b.top + b.height / 2 - box.top}px` } : { x: '50%', y: '92%' });
        setIndex((next + NAMES.length) % NAMES.length);
    }, []);

    useEffect(() => {
        if (!running) return undefined;
        const t = setTimeout(() => { if (!document.hidden) go(index + 1); }, TIME);
        return () => clearTimeout(t);
    }, [index, running, go]);

    useEffect(() => { // load the next bowl early, so a change never shows an empty bowl
        Object.values(worldOf(NAMES[(index + 1) % NAMES.length]).layers).filter(Boolean).forEach((src) => { new Image().src = src; });
    }, [index]);

    const onKey = (e) => {
        if (e.key === 'ArrowRight') go(index + 1);
        if (e.key === 'ArrowLeft') go(index - 1);
    };

    return (
        <section
            ref={stage} data-depth aria-label="Our products" onPointerMove={trackMouse} onKeyDown={onKey}
            onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 60) go(index + (d < 0 ? 1 : -1)); }}
            className="stage relative overflow-hidden" style={{ background: world.bg, ...stageVars(wordOf(name), foot) }}
        >
            <AnimatePresence initial={false}>
                <motion.div
                    key={name} className="absolute inset-0" style={{ background: world.bg, ...stageVars(wordOf(name), foot) }}
                    initial={still ? { opacity: 0 } : { clipPath: `circle(0% at ${from.x} ${from.y})` }}
                    animate={still ? { opacity: 1 } : { clipPath: `circle(150% at ${from.x} ${from.y})` }}
                    exit={{ zIndex: 0, transition: { duration: 1.1 } }}
                    transition={{ duration: 1.15, ease: [0.7, 0, 0.2, 1] }}
                >
                    <div className="stage-word">
                        <BigName text={wordOf(name)} colour={world.title} delay={0.3} />
                    </div>
                    <div className="stage-picture">
                        <Pieces pieces={world.pieces} />
                        <motion.div
                            className="relative z-10 h-full"
                            initial={{ y: '70%', rotate: -16, scale: 0.8 }}
                            animate={{ y: 0, rotate: 0, scale: 1 }}
                            exit={{ y: '55%', scale: 0.85, transition: { duration: 0.8, ease: 'easeIn' } }}
                            transition={{ duration: 1.3, delay: 0.18, ease }}
                        >
                            <Link to={productPath(name)} aria-label={`See ${name}`} className="block h-full">
                                <Depth world={world} alt={name} />
                            </Link>
                        </motion.div>
                    </div>
                    <div className="stage-foot z-30 px-5 sm:px-10 lg:px-12 pt-4 lg:pb-14 max-lg:!bottom-auto max-lg:!top-[calc(100%-var(--foot))]" style={{ color: world.text }}>
                        <div><Words world={world} main /></div>
                        <div className="hidden lg:block lg:text-right pb-[calc(max(2.05vw,44px)+1rem)]"><Link to={productPath(name)} className="inline-flex items-center gap-2 text-xl font-semibold hover:gap-4 transition-all">{name} <ArrowRight size={20} /></Link></div>
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Only the buttons are used here; the invisible words keep them in their place. */}
            <div ref={footRef} className="stage-foot pointer-events-none z-40 px-5 sm:px-10 lg:px-12 pt-4 pb-9 lg:pb-14 max-lg:space-y-5" style={{ color: world.text }}>
                <div className="invisible !pointer-events-none"><Words world={world} /></div>
                <div className="lg:text-right !pointer-events-none">
                    <p className="hidden lg:block text-xl mb-4 invisible">{name}</p>
                    <div className="pointer-events-auto">
                    <div className="flex items-center lg:justify-end gap-1.5 sm:gap-2 lg:gap-[.5vw]">
                        {NAMES.map((n, i) => {
                            const w = worldOf(n);
                            const on = i === index;
                            return (
                                <button key={n} onClick={(e) => go(i, e)} aria-label={n} aria-current={on} className="relative w-[38px] h-[38px] sm:w-[48px] sm:h-[48px] lg:w-[2.05vw] lg:h-[2.05vw] shrink-0 rounded-full transition-transform duration-500 hover:-translate-y-1.5" style={{ background: w.bg, transform: on ? 'scale(1.12)' : undefined, boxShadow: '0 5px 16px rgba(0,0,0,.28)' }}>
                                    <img src={w.thumb} alt="" className="absolute inset-0 m-auto w-[78%]" />
                                    <svg viewBox="0 0 40 40" className="absolute -inset-[3px] -rotate-90" aria-hidden="true">
                                        <circle cx="20" cy="20" r="19" fill="none" stroke={w.title} strokeOpacity=".35" strokeWidth="1.6" />
                                        {on && <motion.circle key={`${n}${running}`} cx="20" cy="20" r="19" fill="none" stroke={w.title} strokeWidth="2.4" initial={{ pathLength: running ? 0 : 1 }} animate={{ pathLength: 1 }} transition={{ duration: running ? TIME / 1000 : 0, ease: 'linear' }} />}
                                    </svg>
                                </button>
                            );
                        })}
                        {!still && (
                            <button onClick={() => setPlaying(!playing)} aria-label={playing ? 'Stop the slides' : 'Play the slides'} className="shrink-0 w-9 h-11 grid place-items-center rounded-full">
                                {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                            </button>
                        )}
                    </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
