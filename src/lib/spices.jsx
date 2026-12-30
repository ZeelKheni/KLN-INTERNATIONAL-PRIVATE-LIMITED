// Spices, seeds and groundnuts. One entry per product.
// No health claims, and no "organic" or "certified" without a valid certificate.
import garlic from '../assets/5.webp';
import banana from '../assets/3.webp';
import moringa from '../assets/4.webp';
import chilli from '../assets/6.webp';
import chilliFlakes from '../assets/clilli_flakes.jpg';
import oregano from '../assets/oregano.jpg';
import turmeric from '../assets/cards/turmeric-powder.webp';
import corianderPowder from '../assets/cards/coriander-powder.webp';
import cuminPowder from '../assets/cards/cumin-powder.webp';
import cardamomPowder from '../assets/cards/cardamom-powder.webp';
import cuminSeeds from '../assets/cards/cumin-seeds.webp';
import corianderSeeds from '../assets/cards/coriander-seeds.webp';
import greenCardamom from '../assets/cards/green-cardamom.webp';
import groundnutKernels from '../assets/cards/groundnut-kernels.webp';
import groundnutInShell from '../assets/cards/groundnut-in-shell.webp';
import whiteSesame from '../assets/cards/white-sesame-seeds.webp';
import blackSesame from '../assets/cards/black-sesame-seeds.webp';

const SPICES = 'Spices';
const SEEDS = 'Seeds & Groundnuts';

// colours: [main, dark, page background]
const items = [
    {
        name: 'Garlic Powder', image: garlic, category: SPICES, headings: ['GARLIC', 'POWDER'], colours: ['#B8860B', '#7a5200', '#fff8e7'],
        short: 'Dehydrated garlic, ground to powder', form: 'Powder, from dehydrated garlic',
        description: 'Dehydrated garlic ground to a pale, free-flowing powder with the full smell and taste of garlic.',
        uses: ['Seasoning mixes and rubs', 'Sauces, soups and marinades', 'Snacks and ready meals'], ask: 'mesh size, moisture and colour',
    },
    {
        name: 'Turmeric Powder', image: turmeric, category: SPICES, headings: ['TURMERIC', 'POWDER'], colours: ['#b86e00', '#7a4700', '#fff7e0'],
        short: 'Dried turmeric, ground', form: 'Powder, from dried turmeric fingers',
        description: 'Dried turmeric ground to a deep yellow powder, for colour and an earthy, slightly bitter taste.',
        uses: ['Curry powders and masala mixes', 'Pickles, sauces and mustard', 'Natural yellow colour in food'], ask: 'mesh size, curcumin content and moisture',
    },
    {
        name: 'Chilli Powder', image: chilli, category: SPICES, headings: ['CHILLI', 'POWDER'], colours: ['#c0302f', '#861f1f', '#fff1ee'],
        short: 'Dried red chilli, ground', form: 'Powder, from dried red chilli',
        description: 'Dried red chilli ground to powder. Tell us the heat and the colour you need.',
        uses: ['Spice mixes and seasonings', 'Sauces and pastes', 'Snacks and meat products'], ask: 'heat (SHU), colour (ASTA) and mesh size',
    },
    {
        name: 'Chilli Flakes', image: chilliFlakes, category: SPICES, headings: ['CHILLI', 'FLAKES'], colours: ['#a31515', '#6d0d0d', '#fff0f0'],
        short: 'Crushed dried red chilli', form: 'Flakes, with or without seeds',
        description: 'Dried red chilli, crushed to flakes for a visible colour and a direct heat.',
        uses: ['Pizza and pasta', 'Oils, dressings and marinades', 'Table packs and seasoning mixes'], ask: 'flake size, share of seeds and heat (SHU)',
    },
    {
        name: 'Coriander Powder', image: corianderPowder, category: SPICES, headings: ['CORIANDER', 'POWDER'], colours: ['#8a6a27', '#5c4515', '#faf5e6'],
        short: 'Coriander seeds, ground', form: 'Powder, from coriander seeds',
        description: 'Coriander seeds ground to a light brown powder with a mild, sweet and citrus-like smell.',
        uses: ['Curry powders and masala mixes', 'Sausages and meat products', 'Soups and sauces'], ask: 'mesh size and moisture',
    },
    {
        name: 'Cumin Powder', image: cuminPowder, category: SPICES, headings: ['CUMIN', 'POWDER'], colours: ['#83582a', '#573817', '#fbf3e6'],
        short: 'Cumin seeds, ground', form: 'Powder, from cumin seeds',
        description: 'Cumin seeds ground to a warm brown powder with a strong, earthy smell.',
        uses: ['Curry, taco and falafel mixes', 'Sauces and dips', 'Meat and snack seasoning'], ask: 'mesh size and moisture',
    },
    {
        name: 'Cardamom Powder', image: cardamomPowder, category: SPICES, headings: ['CARDAMOM', 'POWDER'], colours: ['#587a33', '#3b5521', '#f5f9ea'],
        short: 'Cardamom, ground', form: 'Powder, from green cardamom',
        description: 'Green cardamom ground to powder, sweet and strongly aromatic.',
        uses: ['Bakery and confectionery', 'Tea, coffee and milk drinks', 'Sweets and desserts'], ask: 'seeds only or whole pod, and mesh size',
    },
    {
        name: 'Cumin Seeds', image: cuminSeeds, category: SPICES, headings: ['CUMIN', 'SEEDS'], colours: ['#83582a', '#573817', '#fbf3e6'],
        short: 'Whole cumin', form: 'Whole seeds',
        description: 'Whole cumin seeds for grinding, blending and packing. Gujarat, our home state, is one of the main cumin-growing regions of India.',
        uses: ['Grinding and spice blending', 'Retail packs', 'Bread, cheese and pickles'], ask: 'purity and cleaning grade',
    },
    {
        name: 'Coriander Seeds', image: corianderSeeds, category: SPICES, headings: ['CORIANDER', 'SEEDS'], colours: ['#8a6a27', '#5c4515', '#faf5e6'],
        short: 'Whole coriander', form: 'Whole seeds',
        description: 'Whole coriander seeds, light brown and round, for grinding, blending and packing.',
        uses: ['Grinding and spice blending', 'Pickles and brines', 'Retail packs'], ask: 'share of split seeds, colour and purity',
    },
    {
        name: 'Green Cardamom', image: greenCardamom, category: SPICES, headings: ['GREEN', 'CARDAMOM'], colours: ['#587a33', '#3b5521', '#f5f9ea'],
        short: 'Whole green pods', form: 'Whole pods',
        description: 'Whole green cardamom pods, sorted by size and colour.',
        uses: ['Retail packs', 'Tea and coffee blends', 'Sweets, rice dishes and bakery'], ask: 'pod size in mm and colour',
    },
    {
        name: 'Oregano', image: oregano, category: SPICES, headings: ['OREGANO', 'LEAVES'], colours: ['#4f7a26', '#355418', '#f6faea'],
        short: 'Dried and rubbed leaves', form: 'Dried leaves, rubbed', origin: 'Stated in the quotation',
        description: 'Dried oregano leaves with a strong, slightly bitter herb smell.',
        uses: ['Pizza and pasta', 'Herb mixes and dressings', 'Sachets and table packs'], ask: 'leaf size and purity',
    },
    {
        name: 'Moringa Leaf Powder', image: moringa, category: SPICES, headings: ['MORINGA', 'LEAF POWDER'], colours: ['#4c7421', '#345114', '#f4f9ea'],
        short: 'Dried moringa leaves, ground', form: 'Powder, from dried leaves',
        description: 'Moringa leaves, dried and ground to a fine green powder.',
        uses: ['Drink and smoothie mixes', 'Tea blends', 'Bakery and snack bars'], ask: 'mesh size, colour and microbiological limits',
    },
    {
        name: 'Ripe Banana Powder', image: banana, category: SPICES, headings: ['RIPE BANANA', 'POWDER'], colours: ['#a37a00', '#6f5300', '#fffbe8'],
        short: 'Ripe banana, dried and ground', form: 'Powder, from ripe bananas',
        description: 'Ripe bananas, dried and ground to a naturally sweet powder.',
        uses: ['Bakery and dessert mixes', 'Drinks and shakes', 'Snacks and cereals'], ask: 'mesh size, moisture and any carrier',
    },
    {
        name: 'Groundnut Kernels', image: groundnutKernels, category: SEEDS, headings: ['GROUNDNUT', 'KERNELS'], colours: ['#a34f2a', '#70341a', '#fdf3ec'],
        short: 'Shelled peanuts', form: 'Shelled kernels, with skin',
        description: 'Shelled groundnuts (peanuts) for roasting, coating and peanut butter.',
        uses: ['Roasting and salting', 'Peanut butter and confectionery', 'Coated snacks'], ask: 'variety, count per ounce, moisture and aflatoxin limit',
    },
    {
        name: 'Groundnut in Shell', image: groundnutInShell, category: SEEDS, headings: ['GROUNDNUT', 'IN SHELL'], colours: ['#8c6425', '#5f4316', '#fdf6e8'],
        short: 'Peanuts in the shell', form: 'In shell',
        description: 'Groundnuts (peanuts) in the shell, for roasting and for retail packs.',
        uses: ['Roasting in the shell', 'Retail packs', 'Bird and animal feed'], ask: 'size, moisture and aflatoxin limit',
    },
    {
        name: 'White Sesame Seeds', image: whiteSesame, category: SEEDS, headings: ['WHITE', 'SESAME SEEDS'], colours: ['#8a6430', '#5e431d', '#fbf5ea'],
        short: 'Natural or hulled', form: 'Whole seeds, natural or hulled',
        description: 'White sesame seeds, natural or hulled, for bakery, tahini and packing.',
        uses: ['Bread, buns and biscuits', 'Tahini and halva', 'Retail packs'], ask: 'natural or hulled, purity and free fatty acid limit',
    },
    {
        name: 'Black Sesame Seeds', image: blackSesame, category: SEEDS, headings: ['BLACK', 'SESAME SEEDS'], colours: ['#3c3732', '#1f1c19', '#f5f2ed'],
        short: 'Whole black sesame', form: 'Whole seeds',
        description: 'Black sesame seeds with a deep colour and a full, nutty taste.',
        uses: ['Bakery and rice dishes', 'Pastes and desserts', 'Seasoning mixes'], ask: 'purity and colour',
    },
];

export const SpicesData = items.map(({ name, image, category, short }) => ({ name, image, category, description: short }));

export const SpicesDetailedData = items.map((p) => ({
    name: p.name,
    img: p.image,
    mainHeadings: p.headings,
    productTitle: p.name,
    productDescription: p.description,
    uses: p.uses,
    form: p.form,
    origin: p.origin || 'India',
    ask: p.ask,
}));

export const SpicesColorData = items.map(({ name, colours: [main, dark, background] }) => ({
    name,
    background: { main: background, element1: `${main}33`, element2: `${main}33` },
    text: {
        mainHeadings: { primary: main, secondary: dark },
        subHeadings: dark,
        productTitle: dark,
        productDescription: '#3f3428',
        floatingSpecs: { primary: main, secondary: dark },
    },
    buttons: {
        orderNow: { background: dark, hover: main },
        learnMore: { border: dark, text: dark, hover: dark },
    },
}));
