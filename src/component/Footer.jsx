import { Facebook, Instagram, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { company } from '@/lib/company';
import { worlds } from '@/lib/worlds';

const XIcon = () => (
    <svg width="20" height="20" viewBox="0 0 512 512" fill="currentColor" aria-hidden="true">
        <path d="M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z" />
    </svg>
);
const icons = { Facebook: <Facebook size={20} />, LinkedIn: <Linkedin size={20} />, Instagram: <Instagram size={20} />, X: <XIcon /> };
const links = [['Products', '/products'], ['Our brands', '/brands'], ['About us', '/about-us'], ['Documents', '/brochures-certificates'], ['Contact', '/contact']];
const row = ['Turmeric Powder', 'Green Cardamom', 'Chilli Powder', 'Coriander Seeds', 'Black Sesame Seeds', 'Groundnut Kernels', 'Oregano', 'White Sesame Seeds', 'Chilli Flakes', 'Cumin Seeds'];

const Footer = () => (
    <footer className="relative overflow-hidden bg-[#0b3c5d] text-[#eaf6ff]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-20 grid md:grid-cols-[1.3fr_.7fr_1.2fr] gap-12 text-lg">
            <div>
                <p className="display text-[clamp(2.2rem,4vw,3.4rem)] text-[#ffc94d]">Tell us what you need.</p>
                <Link to="/contact#inquiry" className="btn mt-6" style={{ '--b': '#ffc94d', '--c': '#0b3c5d', '--h': '#fff6e4' }}>Ask for a quotation</Link>
            </div>
            <ul className="space-y-1">
                {links.map(([title, to]) => <li key={to}><Link to={to} className="inline-block py-1.5 hover:text-[#ffc94d] hover:translate-x-1.5 transition-all">{title}</Link></li>)}
            </ul>
            <div className="space-y-3">
                <p>{company.address}</p>
                <p><a href={`tel:${company.phone.replace(/\s/g, '')}`} className="hover:text-[#ffc94d]">{company.phone}</a></p>
                <p><a href={`mailto:${company.email}`} className="hover:text-[#ffc94d] break-all">{company.email}</a></p>
                <div className="flex gap-3 pt-2">
                    {company.social.map(({ platform, url }) => (
                        <a key={platform} href={url} target="_blank" rel="noopener noreferrer" aria-label={`KLN International on ${platform}`} className="w-12 h-12 grid place-items-center rounded-full bg-white/10 hover:bg-[#ffc94d] hover:text-[#0b3c5d] hover:-translate-y-1 transition-all">{icons[platform]}</a>
                    ))}
                </div>
            </div>
        </div>
        <p className="max-w-6xl mx-auto px-5 sm:px-8 mt-14 text-base">© {new Date().getFullYear()} {company.legalName}</p>
        <div className="mt-4 -mb-[4vw] overflow-hidden" aria-hidden="true">
            <div className="marquee" style={{ '--speed': '70s' }}>
                {[...row, ...row].map((n, i) => <img key={i} src={worlds[n].thumb} alt="" loading="lazy" className="w-[30vw] sm:w-[18vw] lg:w-[14vw] mx-[1.4vw] shrink-0" />)}
            </div>
        </div>
    </footer>
);

export default Footer;
