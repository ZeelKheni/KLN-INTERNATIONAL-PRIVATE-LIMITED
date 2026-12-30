// The facts about KLN that the website shows. Change them here only.
// Rule: write nothing here, or anywhere on the site, that KLN cannot prove.
export const company = {
    name: 'KLN International',
    legalName: 'KLN International Private Limited',
    director: 'Deep Lakhani',
    addressLines: ['B-701, Silver Coin,', 'opposite Uttran Power House,', 'Chorasi, Surat 394105,', 'Gujarat, India'],
    address: 'B-701, Silver Coin, opposite Uttran Power House, Chorasi, Surat 394105, Gujarat, India',
    phone: '+91 79843 33872',
    whatsapp: '917984333872',
    email: 'contact@kln-international.com',
    hours: ['Monday to Friday: 9 AM to 6 PM', 'Saturday: 10 AM to 4 PM', 'India time (UTC+5:30)'],
    social: [
        { platform: 'Facebook', url: 'https://www.facebook.com/profile.php?id=100093118888888' },
        { platform: 'LinkedIn', url: 'https://www.linkedin.com/company/106160854/' },
        { platform: 'Instagram', url: 'https://www.instagram.com/klninternational.pvt.ltd/' },
        { platform: 'X', url: 'https://x.com/kln2025' },
    ],
};

export const whatsappLink = (text) => `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;
export const mailLink = (subject, body) =>
    `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
