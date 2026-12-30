import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight } from 'lucide-react';
import Hero from '../component/Hero';
import Amount from '../component/Amount';
import Journey from '../component/Journey';
import ProductTile from '@/component/ProductTile';
import { Headline, Reveal } from '@/component/Reveal';
import { Pieces, trackMouse } from '@/component/World';
import { SpicesData } from '@/lib/spices';
import WhatsappIcon from '@/component/WhatsappIcon';
import Intro, { introWanted } from '@/component/Intro';
import { company, whatsappLink } from '@/lib/company';
import { productPath, worldOf } from '@/lib/worlds';
import logo from '../assets/Logo/KLNLogo.webp';

const featured = ['White Sesame Seeds', 'Chilli Flakes', 'Coriander Seeds', 'Moringa Leaf Powder', 'Groundnut Kernels', 'Oregano', 'Cardamom Powder', 'Ripe Banana Powder'];

const Ribbon = () => (
    <div className="bg-[#21130c] text-[#fff6e4] py-5 sm:py-7 overflow-hidden -rotate-1 scale-[1.02] relative z-20 -mt-4 lg:-mt-6">
        <div className="marquee">
            {[...SpicesData, ...SpicesData].map((p, i) => (
                <Link key={i} to={productPath(p.name)} tabIndex={i < SpicesData.length ? 0 : -1} aria-hidden={i >= SpicesData.length} className="flex items-center shrink-0 pr-8 hover:opacity-70 transition-opacity">
                    <img src={worldOf(p.name).thumb} alt="" className="w-20 sm:w-28 mr-4" loading="lazy" />
                    <span className="display text-3xl sm:text-5xl whitespace-nowrap">{p.name}</span>
                </Link>
            ))}
        </div>
    </div>
);

const mixed = ['Turmeric Powder', 'Chilli Powder', 'Green Cardamom', 'Garlic Powder', 'Groundnut in Shell', 'Moringa Leaf Powder', 'Coriander Seeds', 'Ripe Banana Powder'].map((n) => worldOf(n).pieces[0]);

// Only above and below the words, never behind them
const EDGES = [
    { x: 4, y: 3, s: 9, d: 20, b: 0, r: -18 }, { x: 88, y: 4, s: 9, d: 20, b: 0, r: 24 }, { x: 30, y: 2, s: 7, d: 12, b: 0, r: 60 }, { x: 62, y: 3, s: 7, d: 14, b: 0, r: -40 },
    { x: 6, y: 86, s: 9, d: 20, b: 0, r: 30 }, { x: 86, y: 86, s: 9, d: 20, b: 0, r: -12 }, { x: 34, y: 88, s: 7, d: 12, b: 0, r: 80 }, { x: 60, y: 87, s: 7, d: 12, b: 0, r: 10 },
];

const Talk = () => (
    <section onPointerMove={trackMouse} className="relative overflow-hidden bg-[#ffc02e] text-[#4a0c05] py-32 sm:py-44">
        <Pieces pieces={mixed} spots={EDGES} />
        <div className="relative z-20 max-w-4xl mx-auto px-5 sm:px-8 text-center">
            <Headline colour="#b3120a" className="text-[clamp(3rem,8.6vw,7.8rem)]">Ask, and get a clear answer</Headline>
            <Reveal delay={0.15}>
                <p className="mt-6 text-xl sm:text-2xl leading-relaxed max-w-2xl mx-auto">We are a young merchant exporter in Surat, Gujarat. You deal directly with the director, from the first question until the goods arrive.</p>
                <div className="mt-9 flex flex-wrap justify-center gap-3">
                    <a href={whatsappLink('Hello, I have a question about your products.')} target="_blank" rel="noopener noreferrer" className="btn" style={{ '--b': '#b3120a', '--c': '#fff6e4', '--h': '#4a0c05', '--hc': '#fff6e4' }}><WhatsappIcon /> Write on WhatsApp</a>
                    <a href={`mailto:${company.email}`} className="btn btn-line" style={{ '--c': '#4a0c05', '--h': '#4a0c05', '--hc': '#ffc02e' }}>Send an email</a>
                </div>
            </Reveal>
        </div>
    </section>
);

const Home = () => {
    const [intro, setIntro] = useState(introWanted);
    const [heroKey, setHeroKey] = useState(0);
    return (
    <>
        {intro && <Intro onStart={() => setHeroKey((k) => k + 1)} onDone={() => setIntro(false)} />}
        <Helmet>
            <title>KLN International | Indian spices, seeds and groundnuts</title>
            <meta name="description" content="KLN International, a merchant exporter in Surat, India, supplies Indian spices, sesame seeds and groundnuts. No minimum order. Ask for a quotation." />
            <meta property="og:type" content="website" />
            <meta property="og:title" content="KLN International | Indian spices, seeds and groundnuts" />
            <meta property="og:description" content="Merchant exporter in Surat, India. No minimum order." />
            <link rel="canonical" href="https://kln-international.com/" />
            <script type="application/ld+json">
                {JSON.stringify({
                    '@context': 'https://schema.org', '@type': 'Organization', name: company.legalName, url: 'https://kln-international.com/',
                    logo: `https://kln-international.com${logo}`, email: company.email, telephone: company.phone,
                    address: { '@type': 'PostalAddress', streetAddress: 'B-701, Silver Coin, opposite Uttran Power House, Chorasi', addressLocality: 'Surat', addressRegion: 'Gujarat', postalCode: '394105', addressCountry: 'IN' },
                })}
            </script>
        </Helmet>
        <main className="overflow-x-clip">
            <Hero key={heroKey} />
            <Ribbon />
            <section className="bg-[#fff6e4] pt-24 pb-24 sm:pt-32">
                <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
                        <Headline colour="#6b1532" className="text-[clamp(2.8rem,7.4vw,6.6rem)] max-w-[9em]">Pick a colour, meet a spice</Headline>
                        <Link to="/products" className="btn">All products <ArrowRight size={20} /></Link>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                        {featured.map((name, i) => (
                            <Reveal key={name} delay={(i % 4) * 0.08} y={90} className={i % 2 ? 'lg:translate-y-10' : ''}>
                                <ProductTile product={SpicesData.find((p) => p.name === name)} />
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>
            <div className="h-0 lg:h-10 bg-[#fff6e4]" />
            <Amount />
            <Journey />
            <Talk />
        </main>
    </>
    );
};

export default Home;
