// Every product has its own colour world: background, title colour, text colour, picture (cut-out photographs) and flying pieces.
const bowls = import.meta.glob('../assets/bowls/*.webp', { eager: true, import: 'default' });
const layers = import.meta.glob('../assets/layers/*.webp', { eager: true, import: 'default' });
const pieces = import.meta.glob('../assets/pieces/*.webp', { eager: true, import: 'default' });
const thumbs = import.meta.glob('../assets/thumbs/*.webp', { eager: true, import: 'default' });
const bowl = (slug) => bowls[`../assets/bowls/${slug}.webp`];
const layer = (slug, part) => layers[`../assets/layers/${slug}-${part}.webp`];
const piece = (...names) => names.map((n) => pieces[`../assets/pieces/${n}.webp`]).filter(Boolean);
const three = (slug) => piece(`${slug}-p0`, `${slug}-p1`, `${slug}-p2`);

const garlic = piece('garlic-a', 'garlic-b', 'garlic-c');
const turmeric = piece('turmeric-a');
const chilli = piece('chilli-a', 'chilli-b', 'chilli-c');
const moringa = piece('moringa-a', 'moringa-b');
const banana = piece('banana-a', 'banana-b', 'banana-c');

const W = (bg, title, text, slug, parts = []) => ({ bg, title, text, bowl: slug ? bowl(slug) : null, layers: slug ? { b: layer(slug, 'b'), m: layer(slug, 'm'), f: layer(slug, 'f') } : null, pieces: parts, thumb: slug ? thumbs[`../assets/thumbs/${slug}.webp`] : null });

export const worlds = {
    'Turmeric Powder': W('#6b1532', '#ffb000', '#fff1dc', 'turmeric-powder', turmeric),
    'Chilli Powder': W('#ffc02e', '#b3120a', '#4a0c05', 'chilli-powder', chilli),
    'Chilli Flakes': W('#2b0f12', '#ff6a4a', '#ffe9dc', 'chilli-flakes', [...three('chilli-flakes'), ...chilli]),
    'Cumin Seeds': W('#0f4a44', '#f0c27a', '#fff3df', 'cumin-seeds', three('cumin-seeds')),
    'Cumin Powder': W('#f2d3a2', '#6b3410', '#3c1d08', 'cumin-powder', three('cumin-seeds')),
    'Green Cardamom': W('#f6c9b8', '#2f5a1e', '#24300f', 'green-cardamom', three('green-cardamom')),
    'Cardamom Powder': W('#274b2c', '#d9e3a0', '#f4f7e2', 'cardamom-powder', three('green-cardamom')),
    'Garlic Powder': W('#4b2e6b', '#f3dfc0', '#f8edff', 'garlic-powder', garlic),
    'Coriander Seeds': W('#1d4e89', '#f2c879', '#fff5e0', 'coriander-seeds', three('coriander-seeds')),
    'Coriander Powder': W('#e9c46a', '#5a3a0c', '#3b2606', 'coriander-powder', three('coriander-seeds')),
    'Groundnut Kernels': W('#f7b267', '#7a2410', '#4a1609', 'groundnut-kernels', three('groundnut-kernels')),
    'Groundnut in Shell': W('#a93419', '#fbddae', '#fff0dc', 'groundnut-in-shell', three('groundnut-in-shell')),
    'White Sesame Seeds': W('#17324d', '#f8e9c8', '#eef4fa', 'white-sesame-seeds', three('white-sesame-seeds')),
    'Black Sesame Seeds': W('#efe3d0', '#17120f', '#2a211b', 'black-sesame-seeds', three('black-sesame-seeds')),
    'Moringa Leaf Powder': W('#f4e7b5', '#3c6418', '#2b3a12', 'moringa-leaf-powder', moringa),
    'Ripe Banana Powder': W('#7a3e12', '#ffe08a', '#fff4d6', 'ripe-banana-powder', banana),
    Oregano: W('#c23f1a', '#fff0c9', '#fff4e2', 'oregano', three('oregano')),
    '1121 Basmati Steam': W('#0b5f91', '#fbf3dc', '#eaf6ff', '1121-basmati-steam', three('1121-basmati-steam')),
    'IR 64 Rice': W('#8c2f39', '#fbefd8', '#fff0ee', 'ir-64-rice', three('ir-64-rice')),
    'Golden Sella': W('#12343b', '#f2b84b', '#eefafa', 'golden-sella', three('golden-sella')),
    Hatkora: W('#dde8a8', '#2c5a1a', '#22400f'),
    Pomegranate: W('#5a0f1e', '#ffb3a7', '#ffecea'),
    'Black Grapes': W('#2a1b4a', '#d6c4ff', '#f4eeff'),
    Grapes: W('#dceb9a', '#3b6212', '#2a430f'),
    Banana: W('#ffd84d', '#5a3b00', '#3f2a00'),
    Lemon: W('#f9e64f', '#3f5b12', '#2f420f'),
    Mango: W('#ff9f2e', '#6a2200', '#4a1800'),
    'Mature Coconut (Brown Coconut)': W('#4a2c1a', '#f7e6cf', '#fff3e4'),
    'Tender Coconut (Green Coconut)': W('#cde9c0', '#1e5a2b', '#17421f'),
    // tops of the category pages
    Coconut: W('#cde9c0', '#1e5a2b', '#17421f', 'coconut', piece('coconut-p0', 'coconut-p1')),
    Fruits: W('#ffd9c2', '#8c1f33', '#4a1420', 'fruits', piece('fruits-p0', 'fruits-p1', 'fruits-p2')),
    'Other goods': W('#0b5f91', '#fff3d6', '#eaf6ff', 'other-goods'),
};

export const photoThumb = (slug) => thumbs[`../assets/thumbs/${slug}.webp`];

const plain = W('#0b5f91', '#fff3d6', '#eaf6ff');
export const worldOf = (name) => worlds[name] || plain;
export const productPath = (name) => `/product/${name.replace(/\s+/g, '+')}`;

// The one giant word that stands behind the bowl
const WORDS = {
    'Green Cardamom': 'Cardamom', 'White Sesame Seeds': 'Sesame', 'Black Sesame Seeds': 'Sesame', 'Ripe Banana Powder': 'Banana',
    '1121 Basmati Steam': 'Basmati', 'IR 64 Rice': 'IR 64', 'Black Grapes': 'Grapes', 'Mature Coconut (Brown Coconut)': 'Coconut', 'Tender Coconut (Green Coconut)': 'Coconut',
};
export const wordOf = (name) => WORDS[name] || name.split(' ')[0];
