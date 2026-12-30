import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import ProductTile from '@/component/ProductTile';
import ProductCard from '@/component/ProductCard';
import PageHeader from '@/component/PageHeader';
import { SpicesData } from '@/lib/spices';
import { FruitsData } from '@/lib/fruits';
import { RiceData } from '@/lib/rice';
import { FabricsData } from '@/lib/fabrics';
import { CoconutData } from '@/lib/coconut';
import { DetergentBleachData } from '@/lib/detergent';
import { PrinterScannerData } from '@/lib/printer-scanner-product';

const food = [...SpicesData, ...FruitsData, ...RiceData, ...CoconutData];
const other = [...FabricsData, ...DetergentBleachData, ...PrinterScannerData];
const OTHER = 'Other goods';
const categories = ['All', 'Spices', 'Seeds & Groundnuts', 'Fruits', 'Rice', 'Coconut'];
const BOWL = { All: 'Chilli Powder', Spices: 'Turmeric Powder', 'Seeds & Groundnuts': 'Groundnut in Shell', Rice: 'Golden Sella', Fruits: 'Ripe Banana Powder', Coconut: 'Green Cardamom', [OTHER]: 'Cumin Seeds' };

const pathFor = (category) => {
    if (category === 'Detergent' || category === 'Bleach') return 'detergent-bleach';
    if (/3D/.test(category)) return 'printers-scanners';
    return 'product';
};

const Products = () => {
    const [params, setParams] = useSearchParams();
    const [term, setTerm] = useState('');
    const asked = params.get('category') || 'All';
    // Old links such as ?category=Detergent still work: they open "Other goods".
    const isOther = asked === OTHER || other.some((p) => p.category === asked);
    const category = isOther ? OTHER : categories.includes(asked) ? asked : 'All';

    const shown = useMemo(() => {
        const t = term.trim().toLowerCase();
        if (t) return [...food, ...other].filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(t));
        if (isOther) return other;
        return category === 'All' ? food : food.filter((p) => p.category === category);
    }, [term, isOther, category]);

    const choose = (c) => { setTerm(''); setParams(c === 'All' ? {} : { category: c }, { preventScrollReset: true }); };

    return (
        <div className="bg-[#fff6e4] min-h-screen">
            <PageHeader key={category} product={BOWL[category]} title={isOther ? 'Other goods' : category === 'All' ? 'Products' : category}>
                {isOther ? 'Fabrics, cleaning products and 3D equipment from our partner companies.' : 'Tell us the quantity you need. There is no minimum order.'}
            </PageHeader>
            <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12">
                <div className="flex flex-col lg:flex-row lg:items-center gap-5 mb-10">
                    <div className="flex flex-wrap gap-2 flex-1">
                        {categories.map((c) => {
                            const on = category === c && !term;
                            return (
                                <button key={c} onClick={() => choose(c)} aria-pressed={on} className="relative min-h-[48px] px-5 rounded-full font-semibold text-lg">
                                    {on && <motion.span layoutId="chip" className="absolute inset-0 rounded-full bg-[#6b1532]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                                    <span className={`relative transition-colors ${on ? 'text-[#ffb000]' : 'hover:text-[#b3120a]'}`}>{c}</span>
                                </button>
                            );
                        })}
                    </div>
                    <div className="relative lg:w-80">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#6b1532]" size={20} />
                        <input type="search" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search products" placeholder="Search products" className="w-full h-[54px] pl-12 pr-5 rounded-full bg-white text-lg border-2 border-[#e9d3a6] focus:outline-none focus:border-[#6b1532]" />
                    </div>
                </div>

                <motion.div layout className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                    <AnimatePresence mode="popLayout">
                        {shown.map((p, i) => (
                            <motion.div key={p.name} layout initial={{ opacity: 0, scale: 0.86, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.86 }} transition={{ duration: 0.5, delay: Math.min(i, 10) * 0.035, ease: [0.16, 1, 0.3, 1] }}>
                                {food.includes(p) ? <ProductTile product={p} /> : <ProductCard product={p} pathname={pathFor(p.category)} />}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>

                {shown.length === 0 && (
                    <p className="text-2xl py-14">We do not list this product. <Link to="/contact#inquiry" className="underline text-[#0b5f91]">Ask us</Link>, we may be able to source it.</p>
                )}
                <p className="mt-14 text-lg">
                    {isOther
                        ? <button onClick={() => choose('All')} className="underline underline-offset-4 text-[#0b5f91] min-h-[44px]">Back to food products</button>
                        : <>We also trade in fabrics, cleaning products and 3D equipment. <button onClick={() => choose(OTHER)} className="underline underline-offset-4 text-[#0b5f91] min-h-[44px]">See other goods</button></>}
                </p>
            </div>
        </div>
    );
};

export default Products;
