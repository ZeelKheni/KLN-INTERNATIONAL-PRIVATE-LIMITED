import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import PageHeader from '@/component/PageHeader';
import { Headline, Reveal } from '@/component/Reveal';
import { company } from '@/lib/company';
import { worldOf } from '@/lib/worlds';
import Fit from '@/component/Fit';

const STORY = 'We are not a factory. We find the producer in India that fits your specification, and we handle the order, the packing and the export for you. We are a new company, so you will not find a long list of references here. What we offer is a clear answer, a quantity that suits you and direct contact with the person who decides.';

const facts = [
    ['Company', company.legalName],
    ['What we are', 'Merchant exporter: we buy from Indian producers and supply buyers abroad'],
    ['Products', 'Spices, sesame seeds and groundnuts'],
    ['Certificates', 'They belong to the producer. We share them on request, before you order'],
    ['Minimum order', 'None'],
    ['Contact', `${company.director}, Director`],
    ['Office', company.address],
];

const Word = ({ children, range, progress }) => {
    const opacity = useTransform(progress, range, [0.18, 1]);
    return <motion.span style={{ opacity }}>{children} </motion.span>;
};

// The words light up while the visitor scrolls
const Story = () => {
    const ref = useRef(null);
    const still = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] });
    const words = STORY.split(' ');
    return (
        <section className="bg-[#6b1532] text-[#ffe3b0] py-28 sm:py-40">
            <p ref={ref} className="display max-w-6xl mx-auto px-5 sm:px-8 text-[clamp(1.9rem,4.9vw,4.3rem)] !leading-[1.14]">
                {still ? STORY : words.map((w, i) => <Word key={i} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 3) / words.length)]}>{w}</Word>)}
            </p>
        </section>
    );
};

const AboutUs = () => (
    <div className="bg-[#fff6e4]">
        <PageHeader title="About us" product="Cumin Seeds">A young merchant exporter in Surat, Gujarat, for Indian spices, seeds and groundnuts.</PageHeader>
        <Story />
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-[1.2fr_1fr] gap-14 items-start">
            <div>
                <Headline colour="#0b5f91" className="text-[clamp(2.6rem,5.6vw,5rem)] mb-8">The facts</Headline>
                <dl>
                    {facts.map(([label, value], i) => (
                        <Reveal key={label} delay={i * 0.04} y={24} className="grid sm:grid-cols-[10rem_1fr] gap-x-6 gap-y-1 py-5 border-t-2 border-[#21130c] text-xl">
                            <dt className="font-semibold">{label}</dt><dd>{value}</dd>
                        </Reveal>
                    ))}
                </dl>
            </div>
            <Reveal className="lg:sticky lg:top-28">
                <Link to="/contact#inquiry" className="tile block relative overflow-hidden rounded-[34px] bg-[#ffc02e] text-[#6b1532] p-8">
                    <h2 className="display text-5xl">Ask us about your product</h2>
                    <span className="btn mt-6 relative z-20" style={{ '--b': '#6b1532', '--c': '#ffc02e', '--h': '#fff6e4', '--hc': '#6b1532' }}>Write to us</span>
                    <div className="mt-8 h-[190px] sm:h-[250px]"><Fit src={worldOf('Chilli Flakes').bowl} align="end" className="bowl" /></div>
                </Link>
            </Reveal>
        </div>
    </div>
);

export default AboutUs;
