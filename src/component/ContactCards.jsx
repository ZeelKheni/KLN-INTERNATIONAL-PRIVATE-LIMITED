import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Reveal } from './Reveal';
import { company } from '@/lib/company';

const COLOURS = [['#0f4a44', '#f0c27a', '#fff3df'], ['#ffc02e', '#b3120a', '#4a0c05'], ['#6b1532', '#ffb000', '#fff1dc'], ['#1d4e89', '#f2c879', '#fff5e0']];

const cards = [
    { icon: MapPin, title: 'Address', lines: company.addressLines },
    { icon: Phone, title: 'Phone', lines: [company.phone], href: `tel:${company.phone.replace(/\s/g, '')}` },
    { icon: Mail, title: 'Email', lines: [company.email], href: `mailto:${company.email}` },
    { icon: Clock, title: 'Hours', lines: company.hours },
];

const ContactCards = () => (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ icon: Icon, title, lines, href }, i) => (
            <Reveal key={title} delay={i * 0.07}>
                <div className="h-full p-6 rounded-[28px] hover:-translate-y-2 transition-transform duration-500" style={{ background: COLOURS[i][0], color: COLOURS[i][2] }}>
                    <Icon size={30} style={{ color: COLOURS[i][1] }} className="mb-8" />
                    <h3 className="display text-3xl mb-2" style={{ color: COLOURS[i][1] }}>{title}</h3>
                    {lines.map((line) => (
                        <p key={line} className="text-lg leading-snug [overflow-wrap:anywhere]">{href ? <a href={href} className="hover:underline">{line}</a> : line}</p>
                    ))}
                </div>
            </Reveal>
        ))}
    </div>
);

export default ContactCards;
