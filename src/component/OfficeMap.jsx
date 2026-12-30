import { MapPin, Navigation } from 'lucide-react';
import { company } from '@/lib/company';

const PLACE = 'Silver Coin, opposite Uttran Power House, Surat 394105';
const OPEN = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PLACE)}`;
const WAY = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(PLACE)}`;
const EMBED = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d929.7354583499147!2d72.86786613305516!3d21.234155026329592!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be04f3bc12d856d%3A0x8ae509f4528a10f3!2sSilver%20Coin!5e0!3m2!1sen!2sin!4v1738489188985!5m2!1sen!2sin';
const PREVIEW = import.meta.env.MODE === 'preview'; // the preview copy may not load anything from Google

// The office: address and buttons always work, also where the Google map is blocked.
const OfficeMap = () => (
    <section className="mt-20 grid lg:grid-cols-[1fr_1.35fr] rounded-[36px] overflow-hidden shadow-[0_24px_70px_rgba(33,19,12,.16)] bg-[#0f4a44] text-[#fff3df]">
        <div className="p-7 sm:p-10 flex flex-col">
            <h2 className="display text-[clamp(2.6rem,5vw,4.4rem)] text-[#f0c27a]">Our office</h2>
            <address className="not-italic mt-5 mb-8 text-xl leading-relaxed">{company.addressLines.map((l) => <span key={l} className="block">{l}</span>)}</address>
            <div className="mt-auto flex flex-wrap gap-3">
                <a href={WAY} target="_blank" rel="noopener noreferrer" className="btn" style={{ '--b': '#f0c27a', '--c': '#0f4a44', '--h': '#fff3df', '--hc': '#0f4a44' }}><Navigation size={20} /> Get directions</a>
                <a href={OPEN} target="_blank" rel="noopener noreferrer" className="btn btn-line" style={{ '--c': '#fff3df', '--h': '#fff3df', '--hc': '#0f4a44' }}><MapPin size={20} /> Google Maps</a>
            </div>
        </div>
        <div className="relative h-72 sm:h-96 lg:h-auto lg:min-h-[420px] bg-[#e9dfc9]">
            {PREVIEW ? (
                <div className="absolute inset-0 grid place-items-center text-center p-8 text-[#21130c]">
                    <div><MapPin size={46} className="mx-auto mb-4 text-[#b3120a]" /><p className="text-xl max-w-xs mx-auto">The Google map appears here on the live website.</p></div>
                </div>
            ) : (
                <iframe src={EMBED} className="absolute inset-0 w-full h-full border-0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Map of the KLN International office" />
            )}
        </div>
    </section>
);

export default OfficeMap;
