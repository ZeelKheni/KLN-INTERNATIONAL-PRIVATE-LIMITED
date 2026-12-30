import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger, scrollTo } from '@/lib/scroll';

const ScrollToTop = () => {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        const anchor = hash && document.getElementById(hash.slice(1));
        if (!anchor) { scrollTo(0, { immediate: true, force: true }); }
        const t = setTimeout(() => {
            ScrollTrigger.refresh();
            const el = hash && document.getElementById(hash.slice(1));
            if (el) scrollTo(el, { offset: -100 });
        }, 350);
        return () => clearTimeout(t);
    }, [pathname, hash]);

    return null;
};

export default ScrollToTop;
