import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Headline, Reveal } from '@/component/Reveal';
import birchLogo from '../assets/brands/birch-finch.webp';
import spiromaLogo from '../assets/brands/spiroma.webp';
import packs from '../assets/spiroma/four.webp';
import bodysuit from '../assets/brands/sage-henley-oak.webp';
import ruffle from '../assets/brands/ruffle-rose.webp';
import joggers from '../assets/brands/joggers-sage.webp';
import sleepsuit from '../assets/brands/sleepsuit-alabaster.webp';
import romper from '../assets/brands/footless-mist.webp';
import './brands.css';

const SHOP = 'https://kln-international.com/Birch&Finch/';

const LINE = [[sleepsuit, 0.78], [ruffle, 0.63], [bodysuit, 0.76], [joggers, 0.7], [romper, 0.76]];
const SHAPES = ['Bodysuits', 'Rompers', 'T-shirts', 'Shorts', 'Co-ord sets', 'Full pants', 'Gift hampers'];

const Clothesline = () => (
    <div className="line" aria-hidden="true">
        <svg viewBox="0 0 1000 60" preserveAspectRatio="none"><path d="M0 8 Q500 62 1000 8" fill="none" stroke="#24402F" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></svg>
        {LINE.map(([src, ratio], i) => (
            <motion.div key={src} className="peg" style={{ '--i': i, '--drop': [0.55, 0.88, 1, 0.88, 0.55][i] }} initial={{ opacity: 0, y: -70 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.1 + i * 0.09, ease: [0.16, 1, 0.3, 1] }}>
                <div className="sway"><i /><img src={src} alt="" style={{ aspectRatio: ratio }} /></div>
            </motion.div>
        ))}
    </div>
);

const Brands = () => (
    <main className="bg-[#fff6e4]">
        <header className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-32 lg:pt-36 pb-12 lg:pb-16 grid lg:grid-cols-[1.2fr_1fr] gap-6 items-end">
            <Headline as="h1" colour="#6b1532" className="text-[clamp(3rem,6.9vw,6.8rem)]">Our brands</Headline>
            <Reveal delay={0.15}><p className="text-xl sm:text-2xl leading-snug max-w-xl lg:pb-3">Two brands that belong to KLN International: soft clothes for babies, and spices for the kitchen.</p></Reveal>
        </header>

        <section aria-labelledby="birch" className="bg-[#F7F4EF] text-[#2B2D2A] border-t border-[#e6dfd5]">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-14 lg:py-20 grid lg:grid-cols-[1fr_1.45fr] gap-10 lg:gap-14 items-center">
                <div>
                    <p className="text-xl font-semibold text-[#8B5139] mb-6">Baby clothing</p>
                    <h2 id="birch"><img src={birchLogo} alt="Birch & Finch. Naturally soft. Gently made." className="w-[min(100%,400px)]" /></h2>
                    <p className="mt-8 text-xl leading-relaxed max-w-lg">Plain, single-colour babywear in sizes from newborn to four years, with gift hampers for new parents.</p>
                    <ul className="mt-6 flex flex-wrap gap-2 max-w-lg">{SHAPES.map((s) => <li key={s} className="px-4 py-2 rounded-full bg-[#E6DFD5] font-medium">{s}</li>)}</ul>
                    <a href={SHOP} target="_blank" rel="noopener noreferrer" className="btn mt-9" style={{ '--b': '#24402F', '--c': '#F7F4EF', '--h': '#B87D64', '--hc': '#fff' }}>Visit the Birch &amp; Finch shop <ExternalLink size={19} /></a>
                </div>
                <Clothesline />
            </div>
        </section>

        <section aria-labelledby="spice" className="bg-black text-[#f3e3c0]">
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-14 lg:py-20 grid lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-14 items-center">
                <Reveal className="max-lg:order-2" y={70}><img src={packs} alt="Design of four Spiroma pouches: red chilli, turmeric, moringa and garlic powder" loading="lazy" className="w-full rounded-[28px]" /></Reveal>
                <div>
                    <p className="text-xl font-semibold text-[#e3aa3a] mb-5">Spices</p>
                    <h2 id="spice"><img src={spiromaLogo} alt="Spiroma" className="w-[min(76%,330px)]" /></h2>
                    <p className="mt-7 text-xl leading-relaxed max-w-lg">Ground spices, whole spices, herbs and fruit powders under one name.</p>
                    <Link to="/spiroma" className="btn mt-8" style={{ '--b': '#e3aa3a', '--c': '#120b06', '--h': '#fff3dc', '--hc': '#120b06' }}>Visit Spiroma <ArrowRight size={20} /></Link>
                </div>
            </div>
        </section>
    </main>
);

export default Brands;
