import { Link } from 'react-router-dom';
import PageHeader from '@/component/PageHeader';
import { worldOf } from '@/lib/worlds';
import Fit from '@/component/Fit';

// Put a certificate here only when it is valid and checked in the issuer's register.
// Example: { title: 'FSSC 22000', holder: 'Producer name', number: '...', validUntil: '2027-05-31', file: '/documents/fssc.pdf' }
const certificates = [];

const onRequest = [
    ['Product specification', 'For the product and grade you choose.'],
    ['Lab report', 'For the lot, from the producer or an outside laboratory.'],
    ["Producer's certificates", 'The food safety certificates of the company that makes the goods.'],
    ['Export documents', 'Invoice, packing list and certificate of origin come with the order. Tell us if your country needs others.'],
];

const today = new Date().toISOString().slice(0, 10);
const valid = certificates.filter((c) => c.validUntil >= today);

const COLOURS = ['Cumin Seeds', 'Chilli Powder', 'Turmeric Powder', 'Coriander Seeds'];

const BrochuresCertificates = () => (
    <div className="bg-[#fff6e4] min-h-screen">
        <PageHeader title="Documents" product="Green Cardamom">
            We buy from Indian producers, so certificates belong to the producer of your goods. Ask, and we send the papers for the product you want.
        </PageHeader>
        <div className="max-w-5xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
            {valid.length > 0 && (
                <ul className="mb-20">
                    {valid.map((c) => (
                        <li key={c.number} className="py-5 text-xl border-t-2 border-[#21130c]">
                            <a href={c.file} className="font-semibold text-[#0b5f91] underline underline-offset-4">{c.title}</a>
                            <p>Holder: {c.holder}. Number {c.number}, valid until {c.validUntil}.</p>
                        </li>
                    ))}
                </ul>
            )}
            {/* Sheets of paper that stack while the visitor scrolls */}
            <div className="space-y-6">
                {onRequest.map(([title, body], i) => {
                    const w = worldOf(COLOURS[i]);
                    return (
                        <div key={title} className="sticky rounded-[36px] px-7 sm:px-12 py-10 sm:py-14 min-h-[330px] grid sm:grid-cols-[1.35fr_1fr] gap-8 items-stretch overflow-hidden shadow-[0_-10px_40px_rgba(0,0,0,.14)]" style={{ top: `${92 + i * 26}px`, background: w.bg, color: w.text }}>
                            <div className="flex flex-col justify-between gap-6">
                                <h2 className="display text-[clamp(2.4rem,5vw,4.3rem)]" style={{ color: w.title }}>{title}</h2>
                                <p className="text-xl sm:text-2xl max-w-md">{body}</p>
                            </div>
                            <div className="hidden sm:block"><Fit src={w.bowl} align="end" /></div>
                        </div>
                    );
                })}
            </div>
            <Link to="/contact?product=Documents#inquiry" className="btn mt-14">Ask for documents</Link>
        </div>
    </div>
);

export default BrochuresCertificates;
