import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import WhatsappIcon from '@/component/WhatsappIcon';
import Fit from '@/component/Fit';
import PageHeader from '@/component/PageHeader';
import ContactCards from '@/component/ContactCards';
import OfficeMap from '@/component/OfficeMap';
import { worldOf, worlds } from '@/lib/worlds';
import { company, mailLink, whatsappLink } from '@/lib/company';

const field = 'w-full px-5 py-3.5 text-lg border-2 border-[#e9d3a6] rounded-2xl bg-white focus:outline-none focus:border-[#6b1532] transition-colors';
const names = Object.keys(worlds).filter((n) => !['Fruits', 'Other goods'].includes(n));

// The site has no server. The form writes the message in the visitor's own email or WhatsApp,
// so an enquiry cannot get lost.
const Contact = () => {
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const [form, setForm] = useState({
        name: '', company: '', country: '',
        product: params.get('product') || params.get('subject') || '',
        quantity: params.get('quantity') || '', message: '',
    });
    const [opened, setOpened] = useState(false);

    const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const text = [
        form.product && `Product: ${form.product}`,
        form.quantity && `Quantity: ${form.quantity}`,
        form.message,
        '',
        [form.name, form.company, form.country].filter(Boolean).join(', '),
    ].filter((line) => line !== false && line !== undefined && line !== null).join('\n').trim();

    const send = (e) => {
        e.preventDefault();
        const viaWhatsapp = e.nativeEvent.submitter?.value === 'whatsapp';
        if (viaWhatsapp) window.open(whatsappLink(text), '_blank', 'noopener');
        else window.location.href = mailLink(`Enquiry: ${form.product || 'products'}`, text);
        setOpened(true);
    };

    const input = (name, label, props = {}) => (
        <div>
            <label htmlFor={name} className="block mb-2 font-medium text-[#21130c]">{label}</label>
            <input id={name} name={name} value={form[name]} onChange={change} className={field} {...props} />
        </div>
    );

    const match = names.find((n) => n.toLowerCase() === form.product.trim().toLowerCase()) || names.find((n) => form.product.trim().length > 3 && n.toLowerCase().includes(form.product.trim().toLowerCase()));
    const inside = names.find((n) => form.product.toLowerCase().includes(n.toLowerCase())); // for example "Spiroma Cumin Seeds"
    const shown = inside && worldOf(inside).bowl ? inside : match && worldOf(match).bowl ? match : 'Turmeric Powder';
    const w = worldOf(shown);

    return (
        <div className="bg-[#fff6e4] min-h-screen">
            <PageHeader title="Contact" product="Coriander Seeds">Tell us the product, the quantity and where it should go. We answer during office hours in India.</PageHeader>
            <div className="max-w-6xl mx-auto px-4 sm:px-8 py-20">
                <section id="inquiry" className="mb-20 grid lg:grid-cols-[1fr_1.35fr] rounded-[36px] overflow-hidden shadow-[0_24px_70px_rgba(33,19,12,.16)] bg-white">
                    {/* The panel takes the colour and the bowl of the product that is typed */}
                    <div className="relative overflow-hidden flex flex-col gap-6 p-7 sm:p-10 transition-colors duration-700" style={{ background: w.bg, color: w.text }}>
                        <h2 className="display text-[clamp(2.6rem,5vw,4.4rem)]" style={{ color: w.title }}>Send an enquiry</h2>
                        <p className="mt-4 text-xl max-w-xs">Your message opens in your own email or WhatsApp, ready to send.</p>
                        <div className="relative mt-auto h-[230px] sm:h-[300px]">
                            <AnimatePresence mode="wait">
                                <motion.div key={shown} className="absolute inset-0" initial={{ y: '120%', rotate: 14 }} animate={{ y: 0, rotate: 0 }} exit={{ y: '130%', transition: { duration: 0.3 } }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                                    <Fit src={w.bowl} align="end" />
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                    <form onSubmit={send} className="space-y-5 p-6 sm:p-10">
                        <div className="grid sm:grid-cols-3 gap-5">
                            {input('name', 'Your name', { required: true, autoComplete: 'name' })}
                            {input('company', 'Company', { autoComplete: 'organization' })}
                            {input('country', 'Country', { required: true, autoComplete: 'country-name' })}
                        </div>
                        <div className="grid sm:grid-cols-2 gap-5">
                            {input('product', 'Product', { required: true, placeholder: 'For example: Cumin Seeds', list: 'products', autoComplete: 'off' })}
                            {input('quantity', 'Quantity', { placeholder: 'For example: 500 kg' })}
                        </div>
                        <datalist id="products">{names.map((n) => <option key={n} value={n} />)}</datalist>
                        <div>
                            <label htmlFor="message" className="block mb-2 font-medium text-[#21130c]">Message</label>
                            <textarea id="message" name="message" rows="5" value={form.message} onChange={change} className={field} placeholder="Specification, packing, port or city of delivery" />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button type="submit" value="email" className="btn"><Mail size={20} /> Send by email</button>
                            <button type="submit" value="whatsapp" className="btn" style={{ '--b': '#176c3a' }}><WhatsappIcon /> Send on WhatsApp</button>
                        </div>
                        {opened && (
                            <p role="status" className="text-[#21130c]">
                                Please press send in the window that opened. If nothing opened, write to <a className="underline" href={`mailto:${company.email}`}>{company.email}</a>.
                            </p>
                        )}
                    </form>
                </section>

                <ContactCards />

                <OfficeMap />
            </div>
        </div>
    );
};

export default Contact;
