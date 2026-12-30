import { useEffect, useState } from 'react';
import WhatsappIcon from './WhatsappIcon';
import { whatsappLink } from '@/lib/company';

// The button waits until the visitor has scrolled, so it does not cover the buttons of the first screen.
const Whatsapp = () => {
    const [shown, setShown] = useState(false);
    useEffect(() => {
        const on = () => setShown(window.scrollY > window.innerHeight * 0.7);
        on();
        window.addEventListener('scroll', on, { passive: true });
        return () => window.removeEventListener('scroll', on);
    }, []);
    return (
    <a
        href={whatsappLink('Hello, I would like to know more about your products.')}
        target="_blank" rel="noopener noreferrer" aria-label="Write to us on WhatsApp"
        className="fixed bottom-5 right-5 z-[900] p-3.5 rounded-full bg-[#25D366] text-white shadow-lg hover:scale-110 transition-all duration-500"
        style={{ transform: shown ? undefined : 'translateY(160%)', opacity: shown ? 1 : 0, visibility: shown ? 'visible' : 'hidden' }}
    >
        <WhatsappIcon size={28} />
    </a>
    );
};

export default Whatsapp;
