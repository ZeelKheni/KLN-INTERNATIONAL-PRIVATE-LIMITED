import { useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from 'lucide-react';

import { SpicesData, SpicesDetailedData } from "@/lib/spices";
import { FruitsData, FruitsDetailedData } from "@/lib/fruits";
import { RiceData, RiceDetailedData } from "@/lib/rice";
import { FabricsData, FabricsDetailedData } from "@/lib/fabrics";
import { CoconutData, CoconutDetailedData } from "@/lib/coconut";
import { whatsappLink } from "@/lib/company";
import { productPath, wordOf, worldOf } from "@/lib/worlds";
import Fit from "@/component/Fit";
import Depth from "@/component/Depth";
import WhatsappIcon from "@/component/WhatsappIcon";
import { stageVars, useFoot } from "@/component/Stage";
import { FRESH } from "@/lib/fresh";
import { BigName, Pieces, trackMouse } from "@/component/World";
import { Headline, Reveal } from "@/component/Reveal";

const products = [...SpicesDetailedData, ...FruitsDetailedData, ...RiceDetailedData, ...CoconutDetailedData, ...FabricsDetailedData];
const order = [...SpicesData, ...FruitsData, ...RiceData, ...CoconutData, ...FabricsData];

// Statements that KLN cannot prove, or that food law restricts, never reach the page.
const CLAIM = /organic|certif|health|immun|diabet|blood|heart|disease|antioxid|inflamm|cancer|remed|medicin|nutri|vitamin|digest|sustainab|eco-friendly|worldwide/i;
const allowed = (list = []) => list.filter((i) => !CLAIM.test(`${i.title} ${i.description}`)).map((i) => i.title);
const cleanText = (text = '') => {
    const kept = text.split(/(?<=\.)\s+/).filter((s) => !CLAIM.test(s)).join(' ');
    return kept || null;
};

const find = (list, name) => list.find((p) => p.name && p.name.toLowerCase() === name.toLowerCase());

const steps = [
    ['Tell us what you need', 'The product, the specification, the quantity and the port or city of delivery. There is no minimum order.'],
    ['Get a quotation', 'It states the price, packing, delivery term and payment terms.'],
    ['Check before you order', "The producer's certificates and lab reports are available on request."],
];

const Top = ({ data, world, description }) => {
    const ref = useRef(null);
    const [footRef, foot] = useFoot();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const rotate = useTransform(scrollYProgress, [0, 1], [0, 7]);
    const plain = data.name.replace(/\s*\(.*\)/, '');
    const word = wordOf(data.name);

    return (
        <section ref={ref} data-depth onPointerMove={trackMouse} className="stage relative overflow-hidden" style={{ background: world.bg, color: world.text, ...stageVars(word, foot) }}>
            <div className="stage-word"><BigName text={word} colour={world.title} delay={0.35} /></div>
            <div className={`stage-picture ${world.bowl ? '' : 'stage-photo'}`}>
                <Pieces pieces={world.pieces} />
                <motion.div style={{ rotate: world.bowl ? rotate : 0 }} className="relative z-10 h-full">
                    <motion.div className="h-full" initial={{ y: '80%', rotate: -22 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.35, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}>
                        {world.bowl
                            ? <Depth world={world} alt={data.name} />
                            : <Fit src={data.img} alt={data.name} photo align="end" loading="eager" />}
                    </motion.div>
                </motion.div>
            </div>
            <div ref={footRef} className="stage-foot z-40 px-5 sm:px-10 lg:px-12 pt-5 pb-14 max-lg:space-y-6">
                <div>
                    <h1 className="display text-[2.1rem] sm:text-5xl lg:text-[clamp(1.8rem,2.9vw,3rem)]" style={{ color: world.title }}>{plain}</h1>
                    {description && <p className="mt-3 text-lg xl:text-xl leading-snug">{description}</p>}
                </div>
                <div className="flex flex-col sm:flex-row lg:flex-col lg:items-end gap-3">
                    <Link to={`/contact?product=${encodeURIComponent(data.name)}#inquiry`} className="btn" style={{ '--b': world.title, '--c': world.bg, '--h': world.text, '--hc': world.bg }}>Ask for a quotation <ArrowRight size={20} /></Link>
                    <a href={whatsappLink(`Hello, I would like a quotation for ${data.name}.`)} target="_blank" rel="noopener noreferrer" className="btn" style={{ '--b': '#25D366', '--c': '#06210f', '--h': '#fff', '--hc': '#06210f' }}><WhatsappIcon /> WhatsApp</a>
                </div>
            </div>
        </section>
    );
};

const Next = ({ name }) => {
    const w = worldOf(name);
    const item = order.find((p) => p.name === name);
    return (
        <Link to={productPath(name)} className="group block overflow-hidden" style={{ background: w.bg, color: w.text }}>
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-14 sm:py-16 grid sm:grid-cols-[1fr_1.1fr] gap-8 items-center">
                <div>
                    <p className="text-xl font-semibold flex items-center gap-2 group-hover:gap-5 transition-all">Next product <ArrowRight size={20} /></p>
                    <p className="display mt-2 text-[clamp(2.6rem,6vw,6rem)]" style={{ color: w.title }}>{name.replace(/\s*\(.*\)/, '')}</p>
                </div>
                <div className="h-[54vw] sm:h-[min(30vw,420px)] transition-transform duration-1000 group-hover:-rotate-3 group-hover:scale-[1.03]"><Fit src={w.bowl || item.image} photo={!w.bowl} /></div>
            </div>
        </Link>
    );
};

const MainProductDetails = () => {
    const { name } = useParams();
    const navigate = useNavigate();
    const found = find(products, name.replace(/\+/g, ' '));
    const data = found && { ...found, ...FRESH[found.name] };

    useEffect(() => { if (!found) navigate('/products', { replace: true }); }, [found, navigate]);
    if (!data) return null;

    const world = worldOf(data.name);
    const uses = data.uses || allowed(data.versatileUses);
    const description = data.uses ? data.productDescription : cleanText(data.productDescription);
    const next = order[(order.findIndex((p) => p.name === data.name) + 1) % order.length].name;
    const specs = [
        data.form && ['Form', data.form],
        data.origin && ['Origin', data.origin],
        ['Minimum order', 'None. Order the quantity you need'],
        ['Packing', 'Tell us the pack size and type you need'],
        data.ask && ['Specification', `Tell us your limits for ${data.ask}`],
        ['Documents', "Producer's certificates and lab reports on request"],
    ].filter(Boolean);

    return (
        <div key={data.name}>
            <Helmet>
                <title>{`${data.name} | KLN International, India`}</title>
                <meta name="description" content={`${data.name} supplied from India by KLN International, Surat. No minimum order. Ask for a quotation.`} />
            </Helmet>
            <Top data={data} world={world} description={description} />

            <section className="relative z-20 -mt-6 rounded-t-[44px] bg-[#fff6e4] text-[#21130c]">
                <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28 grid lg:grid-cols-[.8fr_1.2fr] gap-10 lg:gap-16">
                    <Headline colour="#0b5f91" className="text-[clamp(2.6rem,5.6vw,5rem)]">What you can order</Headline>
                    <dl>
                        {specs.map(([label, value], i) => (
                            <Reveal key={label} delay={i * 0.05} y={26} className="grid sm:grid-cols-[11rem_1fr] gap-x-6 gap-y-1 py-5 border-t-2 border-[#21130c]">
                                <dt className="text-xl font-semibold">{label}</dt><dd className="text-xl">{value}</dd>
                            </Reveal>
                        ))}
                    </dl>
                </div>
                {uses.length > 0 && (
                    <div className="py-16 sm:py-24 overflow-hidden" style={{ background: world.title, color: world.bg }}>
                        <div className="max-w-6xl mx-auto px-5 sm:px-8">
                            <h2 className="text-2xl font-semibold mb-4">Where it is used</h2>
                            {uses.map((use, i) => (
                                <motion.p key={use} className="display text-[clamp(2.3rem,7.2vw,6.4rem)] !leading-[1.04]" initial={{ x: i % 2 ? 160 : -160, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}>{use}</motion.p>
                            ))}
                        </div>
                    </div>
                )}
                <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
                    <Headline colour="#0b5f91" className="text-[clamp(2.6rem,5.6vw,5rem)] mb-10">How to order</Headline>
                    <ol className="grid md:grid-cols-3 gap-8">
                        {steps.map(([title, body], i) => (
                            <li key={title}><Reveal delay={i * 0.1}>
                                <span className="display grid place-items-center w-20 h-20 rounded-full text-4xl mb-5" style={{ background: world.bg, color: world.title }}>{i + 1}</span>
                                <h3 className="text-2xl font-semibold mb-2">{title}</h3><p className="text-lg leading-relaxed">{body}</p>
                            </Reveal></li>
                        ))}
                    </ol>
                </div>
            </section>
            <Next name={next} />
        </div>
    );
};

export default MainProductDetails;
