import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { lockScroll } from '@/lib/scroll';
import logo from '../assets/Logo/KLNLogo.webp';

const links = [
    ['Products', '/products'], ['Our brands', '/brands'], ['About us', '/about-us'], ['Documents', '/brochures-certificates'],
    ['Contact', '/contact'],
];

const Navbar = () => {
    const [open, setOpen] = useState(false);
    const [hidden, setHidden] = useState(false);
    const { pathname } = useLocation();

    useEffect(() => { setOpen(false); setHidden(false); }, [pathname]);
    useEffect(() => { lockScroll(open); return () => lockScroll(false); }, [open]);
    useEffect(() => { // the bar leaves on the way down and returns on the way up
        let last = window.scrollY;
        const on = () => { const y = window.scrollY; if (Math.abs(y - last) > 8) { setHidden(y > last && y > 260); last = y; } };
        window.addEventListener('scroll', on, { passive: true });
        return () => window.removeEventListener('scroll', on);
    }, []);

    return (
        <>
            <header className="fixed top-3 sm:top-4 inset-x-3 sm:inset-x-6 z-[1000] transition-transform duration-500 focus-within:!translate-y-0" style={{ transform: hidden && !open ? 'translateY(-200%)' : 'none' }}>
                <div className="max-w-6xl mx-auto h-[62px] pl-3 pr-2 rounded-full bg-[#fff6e4] text-[#21130c] shadow-[0_8px_30px_rgba(0,0,0,.16)] flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2.5">
                        <img src={logo} alt="" className="h-11 w-auto" />
                        <span className="display text-[1.35rem] text-[#0b5f91]">KLN International</span>
                    </Link>
                    <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
                        {links.map(([title, to], i) => (
                            <NavLink key={to} to={to} className={({ isActive }) => `relative px-4 h-[46px] grid place-items-center rounded-full font-semibold transition-colors ${i === links.length - 1 ? 'bg-[#0b5f91] text-white hover:bg-[#21130c]' : isActive ? 'bg-[#f3e0b8]' : 'hover:bg-[#f8ebcd]'}`}>{title}</NavLink>
                        ))}
                    </nav>
                    <button className="lg:hidden w-12 h-12 rounded-full bg-[#0b5f91] grid place-items-center" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
                        <span className="relative w-5 h-3.5">
                            <i className="absolute inset-x-0 h-[2.5px] rounded bg-white transition-all duration-300" style={{ top: open ? 6 : 1, transform: open ? 'rotate(45deg)' : 'none' }} />
                            <i className="absolute inset-x-0 h-[2.5px] rounded bg-white transition-all duration-300" style={{ top: open ? 6 : 11, transform: open ? 'rotate(-45deg)' : 'none' }} />
                        </span>
                    </button>
                </div>
            </header>
            <AnimatePresence>
                {open && (
                    <motion.nav
                        aria-label="Main" className="lg:hidden fixed inset-0 z-[990] bg-[#6b1532] px-7 pt-28 pb-10 flex flex-col justify-center gap-1"
                        initial={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }} animate={{ clipPath: 'circle(150% at calc(100% - 44px) 44px)' }} exit={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }}
                        transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}
                    >
                        {links.map(([title, to], i) => (
                            <motion.div key={to} initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.18 + i * 0.06, duration: 0.6 }}>
                                <NavLink to={to} onClick={() => setOpen(false)} className="display block py-3 text-[min(3.1rem,7.4svh)] text-[#ffb000]">{title}</NavLink>
                            </motion.div>
                        ))}
                    </motion.nav>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
