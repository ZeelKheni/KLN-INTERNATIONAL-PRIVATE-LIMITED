import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Footer from './Footer';
import Navbar from './Navbar';
import { startSmoothScroll } from '@/lib/scroll';
import { worldOf } from '@/lib/worlds';

const pages = /^\/(products|brands|about-us|team|contact|brochures-certificates|supplier|printers-scanners(\/.+)?|detergent-bleach(\/.+)?|product\/.+)?$/;

// A coloured curtain rises at every change of page. On a product page it has the colour of the product.
const Curtain = ({ pathname }) => {
    const first = useRef(true);
    const still = useReducedMotion();
    useEffect(() => { first.current = false; }, []);
    if (first.current || still) return null;
    const colour = pathname.startsWith('/product/') ? worldOf(decodeURIComponent(pathname.slice(9)).replace(/\+/g, ' ')).bg : '#0b5f91';
    return (
        <motion.div key={pathname} aria-hidden="true" className="fixed inset-0 z-[950] pointer-events-none" style={{ background: colour }}
            initial={{ y: 0, borderRadius: '0 0 0% 0%' }} animate={{ y: '-125%', borderRadius: '0 0 50% 50%' }} transition={{ duration: 0.95, delay: 0.1, ease: [0.76, 0, 0.18, 1] }} />
    );
};

const Layout = ({ children }) => {
    // GitHub Pages adds a "/" at the end of an address, so compare without it.
    const pathname = useLocation().pathname.replace(/\/+$/, '') || '/';
    useEffect(() => { startSmoothScroll(); }, []);

    if (!pages.test(pathname)) return children;
    return (
        <>
            <Navbar />
            {children}
            <Footer />
            <Curtain pathname={pathname} />
        </>
    );
};

export default Layout;
