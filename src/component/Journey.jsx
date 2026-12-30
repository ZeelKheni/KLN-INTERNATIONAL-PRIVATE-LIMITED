import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { calm, gsap, ScrollTrigger } from '@/lib/scroll';

const Ship = lazy(() => import('./Ship'));

const STEPS = [
    ['You tell us', 'The product, the specification, the quantity and where it should go.'],
    ['We find the producer', 'We look in India for the producer whose goods fit your specification.'],
    ['You check first', "You get a quotation, and the producer's certificates and lab report on request, before you order."],
    ['The goods sail', 'We arrange packing and export documents. The director stays your contact until the goods arrive.'],
];
const SKY = ['#ffd9a0', '#ffb877', '#ef7f5a', '#2c3f73'];
const SEA = ['#1b7f9e', '#16708f', '#175b80', '#10264f'];
const INK = ['#5b2408', '#5b2408', '#3c0f1c', '#fff0d8'];

const wavePath = (h, a) => {
    let d = `M0 ${h}`;
    for (let x = 0; x < 2400; x += 200) d += ` q50 ${-a} 100 0 t100 0`;
    return `${d} V400 H0 Z`;
};

const Journey = () => {
    const root = useRef(null);
    const [step, setStep] = useState(0);
    const [near, setNear] = useState(false);

    useEffect(() => {
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '900px' });
        io.observe(root.current);
        if (calm()) return () => io.disconnect();
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6, onUpdate: (s) => setStep(Math.min(3, Math.floor(s.progress * 4.001))) } });
            tl.fromTo('.ship', { xPercent: -64, left: '0%' }, { xPercent: -36, left: '100%', duration: 1 }, 0)
                .to('.sun', { yPercent: window.innerWidth < 640 ? 170 : 330, duration: 0.85 }, 0)
                .fromTo('.stars', { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.78)
                .fromTo('.route', { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
                .to('.far', { xPercent: -22, duration: 1 }, 0);
            [1, 2, 3].forEach((i) => tl.to('.sky', { backgroundColor: SKY[i], duration: 0.25 }, i * 0.25 - 0.12).to('.sea', { color: SEA[i], duration: 0.25 }, i * 0.25 - 0.12));
        }, root);
        return () => { io.disconnect(); ctx.revert(); ScrollTrigger.refresh(); };
    }, []);

    if (typeof window !== 'undefined' && calm()) {
        return (
            <section ref={root} className="py-24 px-5" style={{ background: SKY[0], color: INK[0] }}>
                <ol className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">{STEPS.map(([t, b], i) => <li key={t}><h3 className="display text-5xl">{i + 1}. {t}</h3><p className="mt-3 text-xl">{b}</p></li>)}</ol>
            </section>
        );
    }

    return (
        <section ref={root} aria-label="How an order works" className="relative h-[420vh]">
            <div className="sky sticky top-0 h-[100svh] overflow-hidden" style={{ backgroundColor: SKY[0] }}>
                <div className="stars absolute inset-0 opacity-0" aria-hidden="true" style={{ backgroundImage: 'radial-gradient(#fff 1.4px, transparent 2px), radial-gradient(#ffe9b8 1.1px, transparent 2px)', backgroundSize: '170px 130px, 230px 190px', backgroundPosition: '20px 30px, 90px 80px', maskImage: 'linear-gradient(#000 30%, transparent 62%)' }} />
                <div className="sun absolute right-[13%] top-[44%] sm:top-[13%] w-[17vmin] h-[17vmin] rounded-full bg-[#fff3c4] shadow-[0_0_120px_50px_#fff0b899]" aria-hidden="true" />
                <svg className="far absolute left-0 bottom-[38%] w-[150%] h-[17%] opacity-30" viewBox="0 0 1500 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200V150C90 90 160 60 260 110S420 170 520 120S690 30 800 80S960 160 1060 120S1260 50 1350 90S1450 150 1500 140V200Z" fill="#3b2a4d" /></svg>

                <div className="absolute inset-x-0 top-[13svh] px-5 sm:px-10 lg:px-16 z-20" style={{ color: INK[step], transition: 'color .6s' }}>
                    <p className="text-xl sm:text-2xl font-semibold mb-2">How an order works</p>
                    <div className="grid">
                        {STEPS.map(([title, body], i) => (
                            <div key={title} aria-hidden={i !== step} className="[grid-area:1/1] transition-all duration-700" style={{ opacity: i === step ? 1 : 0, transform: `translateY(${(i - step) * 46}px)`, visibility: i === step ? 'visible' : 'hidden' }}>
                                <h2 className="display text-[min(clamp(2.7rem,7.8vw,7.2rem),13svh)] sm:whitespace-nowrap">{title}</h2>
                                <p className="mt-3 text-xl sm:text-[1.6rem] leading-snug max-w-xl">{body}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="absolute inset-x-[6%] bottom-[9svh] z-30 h-[5px] rounded-full bg-white/25" aria-hidden="true"><div className="route h-full rounded-full bg-[#ffd36b] origin-left scale-x-0" /></div>

                <div className="sea" style={{ color: SEA[0] }}>
                    <svg className="wave absolute left-0 bottom-0 w-[200%] h-[42%]" style={{ '--w': '19s', filter: 'brightness(1.28) saturate(.85)' }} viewBox="0 0 2400 400" preserveAspectRatio="none" aria-hidden="true"><path d={wavePath(60, 24)} fill="currentColor" /></svg>
                    <div className="ship absolute bottom-[24.5%] w-[min(92vw,46svh)] sm:w-[min(60vw,40svh)] [@media(min-width:640px)_and_(min-height:840px)]:w-[min(60vw,56svh)] z-10"><div className="bob">{near && <Suspense fallback={null}><Ship /></Suspense>}</div></div>
                    <svg className="wave absolute left-0 bottom-0 w-[200%] h-[33%] z-20" style={{ '--w': '12s' }} viewBox="0 0 2400 400" preserveAspectRatio="none" aria-hidden="true"><path d={wavePath(50, 34)} fill="currentColor" /></svg>
                </div>
            </div>
        </section>
    );
};

export default Journey;
