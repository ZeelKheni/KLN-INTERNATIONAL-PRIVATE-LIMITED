import { useEffect, useRef, useState } from 'react';

import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowDown, ArrowRight, Mail } from 'lucide-react';
import '@fontsource/libre-caslon-display/latin-400.css';
import '@fontsource/libre-caslon-text/latin-400.css';
import Fit from '@/component/Fit';
import WhatsappIcon from '@/component/WhatsappIcon';
import { Reveal } from '@/component/Reveal';
import { calm, scrollTo } from '@/lib/scroll';
import { company, mailLink, whatsappLink } from '@/lib/company';
import { SpicesData, SpicesDetailedData } from '@/lib/spices';
import { worldOf } from '@/lib/worlds';
import logo from '../assets/brands/spiroma.webp';
import mark from '../assets/brands/spiroma-mark.webp';
import './spiroma.css';

const art = import.meta.glob('../assets/spiroma/*.webp', { eager: true, import: 'default' });
const pic = (name) => art[`../assets/spiroma/${name}.webp`];

// The four spices that have a pack. The pictures are the brand's own drawings and pack designs.
const FOUR = [
    { key: 'chilli', name: 'Red chilli powder', product: 'Chilli Powder', colour: '#f0503c' },
    { key: 'turmeric', name: 'Turmeric powder', product: 'Turmeric Powder', colour: '#ff9f2a' },
    { key: 'moringa', name: 'Moringa powder', product: 'Moringa Leaf Powder', colour: '#7fc045' },
    { key: 'garlic', name: 'Garlic powder', product: 'Garlic Powder', colour: '#f3e6c4' },
].map((s) => ({ ...s, info: SpicesDetailedData.find((p) => p.name === s.product) }));

// The goods named in the trade mark application for SPIROMA (No. 7739053).
const RANGE = ['Turmeric Powder', 'Chilli Powder', 'Coriander Powder', 'Cumin Powder', 'Cardamom Powder', 'Garlic Powder', 'Moringa Leaf Powder', 'Ripe Banana Powder', 'Chilli Flakes', 'Oregano', 'Cumin Seeds', 'Coriander Seeds', 'Green Cardamom', 'Groundnut in Shell']
    .map((name) => ({ ...SpicesDetailedData.find((p) => p.name === name), ...SpicesData.find((p) => p.name === name), world: worldOf(name) }));

// Spice powder blows in from the sides and settles into the logo.
const PowderLogo = () => {
    const box = useRef(null);
    const canvas = useRef(null);
    const [done, setDone] = useState(calm);

    useEffect(() => {
        if (done) return undefined;
        let frame = 0, alive = true;
        const img = new Image();
        img.onload = () => {
            if (!alive) return;
            const cv = canvas.current, r = cv.getBoundingClientRect(), b = box.current.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2), W = r.width, H = r.height, ox = b.left - r.left, oy = b.top - r.top;
            cv.width = W * dpr; cv.height = H * dpr;
            const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const w = Math.round(b.width), h = Math.round(b.height), t = document.createElement('canvas'); t.width = w; t.height = h;
            const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
            const px = g.getImageData(0, 0, w, h).data, step = Math.max(2, Math.round(Math.sqrt((w * h) / (W < 700 ? 16000 : 34000)))), grains = [];
            for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
                const i = (y * w + x) * 4; if (px[i + 3] < 130) continue;
                const l = 0.82 + Math.random() * 0.36, side = Math.random() < 0.5 ? -1 : 1;
                grains.push({ x: ox + x + Math.random() * step, y: oy + y + Math.random() * step, sx: W / 2 + side * W * (0.45 + Math.random() * 0.35), sy: H * (0.55 + Math.random() * 0.6), c: `rgb(${px[i] * l | 0},${px[i + 1] * l | 0},${px[i + 2] * l | 0})`, d: 0.15 + (1 - y / h) * 0.7 + Math.random() * 0.5, k: 30 + Math.random() * 120, s: step * (0.55 + Math.random() * 0.65) });
            }
            let t0 = 0;
            const draw = (now) => {
                if (!alive) return;
                t0 = t0 || now; const T = (now - t0) / 1000; let moving = false;
                ctx.clearRect(0, 0, W, H);
                grains.forEach((p) => {
                    const q = Math.min(1, Math.max(0, (T - p.d) / 1.7)); if (q <= 0) { moving = true; return; }
                    if (q < 1) moving = true;
                    const e = 1 - (1 - q) ** 4, curl = Math.sin(q * Math.PI) * p.k;
                    ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, q * 3);
                    ctx.fillRect(p.sx + (p.x - p.sx) * e + curl * Math.sin(q * 5 + p.k), p.sy + (p.y - p.sy) * e - curl * 0.8, p.s, p.s);
                });
                if (moving) frame = requestAnimationFrame(draw); else setTimeout(() => alive && setDone(true), 250);
            };
            frame = requestAnimationFrame(draw);
        };
        img.onerror = () => setDone(true);
        img.src = logo;
        return () => { alive = false; cancelAnimationFrame(frame); };
    }, [done]);

    return (
        <>
            <canvas ref={canvas} aria-hidden="true" className="powder" style={{ opacity: done ? 0 : 1 }} />
            <h1 ref={box} className="sp-logo"><img src={logo} alt="Spiroma" width="1100" height="978" style={{ opacity: done ? 1 : 0 }} /></h1>
        </>
    );
};

// One field, four harvests: the drawing changes while the visitor scrolls.
const Field = () => {
    const root = useRef(null);
    const still = calm();
    const [index, setIndex] = useState(0);
    const { scrollYProgress } = useScroll({ target: root, offset: ['start start', 'end end'] });
    useMotionValueEvent(scrollYProgress, 'change', (v) => { if (!still) setIndex(Math.min(3, Math.floor(v * 4.001))); });
    const go = (i) => {
        if (still) { setIndex(i); return; }
        const el = root.current, top = el.getBoundingClientRect().top + window.scrollY;
        scrollTo(top + (el.offsetHeight - window.innerHeight) * ((i + 0.5) / 4));
    };
    const s = FOUR[index];
    return (
        <section id="range" ref={root} className="sp-field" style={{ height: still ? 'auto' : '360vh' }} aria-label="Four spices">
            <div className={`sp-stage ${still ? '' : 'sticky top-0'}`}>
                <div className="sp-drawing">
                    {FOUR.map((f, i) => <img key={f.key} src={pic(`field-${f.key}`)} alt={i === index ? `Drawing: a woman dries ${f.name.replace(' powder', '')} in a field` : ''} aria-hidden={i !== index} style={{ opacity: i === index ? 1 : 0 }} />)}
                </div>
                <div className="sp-side">
                    <div className="grid">
                        {FOUR.map((f, i) => (
                            <div key={f.key} className="sp-card" aria-hidden={i !== index} style={{ opacity: i === index ? 1 : 0, visibility: i === index ? 'visible' : 'hidden', transform: `translateY(${(i - index) * 34}px)` }}>
                                <h2 className="sp-title text-[clamp(2.7rem,min(5.4vw,10svh),5.6rem)]" style={{ color: f.colour }}>{f.name}</h2>
                                <p className="mt-4 text-lg sm:text-xl leading-snug max-w-lg">{f.info.productDescription}</p>
                                <p className="mt-2 text-lg max-w-lg text-[#cdb98d]">Used in: {f.info.uses.join(', ').toLowerCase()}</p>
                                <Link to={`/contact?product=${encodeURIComponent(`Spiroma ${f.product}`)}#inquiry`} tabIndex={i === index ? 0 : -1} className="btn mt-6" style={{ '--b': f.colour, '--c': '#120b06', '--h': '#fff3dc', '--hc': '#120b06' }}>Ask about {f.name.replace(' powder', '').toLowerCase()} <ArrowRight size={20} /></Link>
                            </div>
                        ))}
                    </div>
                    <div className="sp-dots" role="group" aria-label="Choose a spice">
                        {FOUR.map((f, i) => <button key={f.key} type="button" onClick={() => go(i)} aria-pressed={i === index} aria-label={f.name} style={{ '--k': f.colour }}><i /></button>)}
                    </div>
                </div>
                <img src={pic(`band-${s.key}`)} alt="" className="sp-band" />
            </div>
        </section>
    );
};

const Packs = () => (
    <section className="sp-packs">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
            <div className="grid lg:grid-cols-[1.2fr_1fr] gap-5 items-end mb-10 lg:mb-14">
                <h2 className="sp-title text-[clamp(2.7rem,6.4vw,6rem)] text-[#e3aa3a]">In a pouch or a jar</h2>
                <Reveal><p className="text-xl sm:text-2xl leading-snug">The pack designs for 100 g. Ask us which spices and sizes are ready, or for a larger quantity.</p></Reveal>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {FOUR.map((f, i) => (
                    <Reveal key={f.key} delay={(i % 4) * 0.08} y={70}>
                        <figure className="sp-pack" style={{ '--k': f.colour }}><div><img src={pic(`pouch-${f.key}`)} alt={`Design of the Spiroma pouch for ${f.name.toLowerCase()}`} loading="lazy" /></div><figcaption style={{ color: f.colour }}>{f.name}</figcaption></figure>
                    </Reveal>
                ))}
            </div>
            <div className="mt-3 sm:mt-5 grid grid-cols-3 lg:grid-cols-[1.45fr_1fr_1fr_1fr] gap-3 sm:gap-5">
                <Reveal className="max-lg:col-span-3" y={70}><div className="sp-jar sp-table"><img src={pic('table')} alt="Red chilli powder in a bowl, whole chillies, garlic and a Spiroma jar on a dark table" loading="lazy" /></div></Reveal>
                {['turmeric', 'moringa', 'garlic'].map((k, i) => <Reveal key={k} delay={(i + 1) * 0.08} y={70}><div className="sp-jar"><img src={pic(`jar-${k}`)} alt={`Design of the Spiroma jar for ${k} powder`} loading="lazy" /></div></Reveal>)}
            </div>
        </div>
    </section>
);

const Range = () => {
    const [index, setIndex] = useState(0);
    const item = RANGE[index]; const w = item.world;
    const chips = useRef(null);
    const pick = (i) => { setIndex(i); const el = chips.current?.children[i]; if (el && window.innerWidth < 1024) chips.current.scrollTo({ left: el.offsetLeft - 20, behavior: calm() ? 'auto' : 'smooth' }); };
    return (
        <section className="sp-range">
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-16 lg:py-[9svh] grid lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-14 lg:min-h-[max(100svh,640px)] items-start lg:content-center">
                <div className="min-w-0">
                    <h2 className="sp-title text-[clamp(2.6rem,5vw,4.8rem)]" style={{ color: '#e3aa3a' }}>The whole range</h2>
                    <div ref={chips} className="sp-names" role="group" aria-label="Choose a spice">
                        {RANGE.map((p, i) => <button key={p.name} type="button" aria-pressed={i === index} onClick={() => pick(i)} onMouseEnter={() => window.matchMedia('(hover: hover) and (min-width: 1024px)').matches && setIndex(i)} style={{ '--on': '#e3aa3a', '--off': '#120b06' }}>{p.name}</button>)}
                    </div>
                </div>
                <div className="min-w-0">
                    <div className="h-[58vw] max-h-[300px] lg:max-h-none lg:h-[min(27vw,44svh)] overflow-visible">
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.div key={item.name} className="h-full" initial={{ opacity: 0, y: 60, rotate: -9 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -30, transition: { duration: 0.18 } }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}><Fit src={w.bowl} alt={item.name} align="end" loading="eager" /></motion.div>
                        </AnimatePresence>
                    </div>
                    <div className="mt-7 lg:min-h-[13.5rem]" aria-live="polite">
                        <h3 className="sp-title text-[2.2rem] sm:text-5xl text-[#e3aa3a]">{item.name}</h3>
                        <p className="mt-3 text-xl leading-snug max-w-xl">{item.productDescription || item.description}</p>
                        {item.uses?.length > 0 && <p className="mt-2 text-lg max-w-xl">Used in: {item.uses.join(', ').toLowerCase()}</p>}
                        <Link to={`/contact?product=${encodeURIComponent(`Spiroma ${item.name}`)}#inquiry`} className="btn mt-6" style={{ '--b': '#e3aa3a', '--c': '#120b06', '--h': '#fff3dc', '--hc': '#120b06' }}>Ask about this <ArrowRight size={20} /></Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

const Spiroma = () => (
    <div className="spiroma">
        <Helmet>
            <title>Spiroma | Spices and food powders from India</title>
            <meta name="description" content="Spiroma is the spice brand of KLN International, Surat, India: ground spices, whole spices, herbs and fruit powders." />
        </Helmet>
        <header className="sp-bar">
            <a href="#top" onClick={(e) => { e.preventDefault(); scrollTo(0); }} className="flex items-center gap-2.5" aria-label="Spiroma, to the top"><img src={mark} alt="" className="h-11 w-auto" /><span className="sp-title text-[1.5rem] sm:text-[1.7rem] text-[#e3aa3a]">Spiroma</span></a>
            <nav className="flex items-center gap-1 sm:gap-3" aria-label="Spiroma">
                <button type="button" onClick={() => scrollTo(document.getElementById('range'))} className="sp-wide">The spices</button>
                <button type="button" onClick={() => scrollTo(document.getElementById('ask'))}>Ask us</button>
                <Link to="/brands">KLN brands</Link>
            </nav>
        </header>
        <main>
            <section className="sp-hero">
                <PowderLogo />
                <div className="sp-words">
                    <p className="sp-title text-[clamp(1.9rem,3.6vw,3.3rem)] text-[#f3dfb6]">The aroma of spice</p>
                    <button type="button" onClick={() => scrollTo(document.getElementById('range'))} className="btn" style={{ '--b': '#e3aa3a', '--c': '#120b06', '--h': '#fff3dc', '--hc': '#120b06' }}>See the spices <ArrowDown size={20} /></button>
                </div>
            </section>
            <Field />
            <Packs />
            <Range />
            <section className="bg-black text-[#f3e3c0]">
                <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
                    <Reveal><p className="sp-title text-[clamp(2.3rem,4.9vw,4.7rem)] !leading-[1.1] text-[#E3AA3A]">Ground spices, whole spices, herbs and fruit powders, under one name.</p></Reveal>
                    <Reveal delay={0.12}><p className="text-xl sm:text-2xl leading-relaxed">Spiroma is the spice brand of {company.legalName}, a merchant exporter in Surat, Gujarat. We buy from producers in India and bring their goods together in one range.</p></Reveal>
                </div>
            </section>
            <section id="ask" className="bg-[#8f1f18] text-[#fff3dc]">
                <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20 lg:py-24 text-center">
                    <h2 className="sp-title text-[clamp(2.6rem,6.4vw,6rem)] text-[#ffd98a]">Which spice do you need?</h2>
                    <p className="mt-5 text-xl sm:text-2xl max-w-2xl mx-auto leading-snug">Ask us about pack sizes, prices and delivery. The producer&apos;s papers are available on request.</p>
                    <div className="mt-9 flex flex-wrap justify-center gap-3">
                        <a href={whatsappLink('Hello, I have a question about Spiroma spices.')} target="_blank" rel="noopener noreferrer" className="btn" style={{ '--b': '#25D366', '--c': '#06210f', '--h': '#fff', '--hc': '#06210f' }}><WhatsappIcon /> WhatsApp</a>
                        <a href={mailLink('Spiroma spices', '')} className="btn" style={{ '--b': '#fff3dc', '--c': '#A6261F', '--h': '#E3AA3A', '--hc': '#3b1a0e' }}><Mail size={20} /> Send an email</a>
                    </div>
                </div>
            </section>
        </main>
        <footer className="bg-black text-[#e9d9b4]">
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 flex flex-wrap items-center justify-between gap-8 text-lg">
                <img src={logo} alt="Spiroma" className="w-36" loading="lazy" />
                <p className="max-w-md">Spiroma™ is a brand of {company.legalName}. {company.address}</p>
                <Link to="/" className="font-semibold underline underline-offset-4">Go to KLN International</Link>
            </div>
        </footer>
    </div>
);

export default Spiroma;
