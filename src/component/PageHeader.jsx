import { motion } from 'framer-motion';
import { Pieces, trackMouse } from './World';
import Depth from './Depth';
import { worldOf } from '@/lib/worlds';

const AROUND = [{ x: 2, y: 2, s: 9, d: 14, b: 0, r: -20 }, { x: 78, y: 0, s: 10, d: 16, b: 0, r: 30 }];

// The coloured top of an inner page: the words have their own column, the bowl has the other one.
const PageHeader = ({ title, children, product = 'Turmeric Powder' }) => {
    const w = worldOf(product);
    return (
        <div data-depth onPointerMove={trackMouse} className="relative overflow-hidden" style={{ background: w.bg, color: w.text }}>
            <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-32 lg:pt-36 pb-10 lg:pb-16 grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-6 items-center">
                <div>
                    <h1 className="display overflow-hidden text-[clamp(3rem,6.9vw,6.8rem)]" style={{ color: w.title, padding: '.04em 0' }}>
                        <motion.span className="block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}>{title}</motion.span>
                    </h1>
                    {children && <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }} className="mt-5 text-xl sm:text-2xl leading-snug max-w-xl">{children}</motion.p>}
                </div>
                <div className="relative h-[52vw] max-h-[340px] lg:max-h-none lg:h-[min(30vw,430px)]">
                    <Pieces pieces={w.pieces} spots={AROUND} />
                    <motion.div className="relative z-10 h-full" initial={{ y: '90%', rotate: 16 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 1.3, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}>
                        <Depth world={w} alt="" />
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default PageHeader;
