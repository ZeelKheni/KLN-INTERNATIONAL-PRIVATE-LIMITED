// Plain, true words for fresh goods and rice. The older texts described the fresh fruit as a powder.
const fruit = (productDescription, uses) => ({ productDescription, uses, form: 'Fresh, whole', ask: 'variety, size, colour and packing' });

export const FRESH = {
    Hatkora: fruit('A fresh wild citrus fruit. Its thick, sour peel gives meat and fish curries their taste.', ['Meat and fish curries', 'Pickles']),
    Pomegranate: fruit('Fresh whole pomegranates with red, juicy seeds.', ['Fresh fruit sale', 'Juice', 'Salads and desserts']),
    'Black Grapes': fruit('Fresh black table grapes, sold in bunches.', ['Fresh fruit sale', 'Fruit salads and desserts']),
    Grapes: fruit('Fresh green table grapes, sold in bunches.', ['Fresh fruit sale', 'Fruit salads and desserts']),
    Banana: fruit('Fresh whole bananas. Tell us how green they should be when they are packed.', ['Fresh fruit sale', 'Baking and shakes']),
    Lemon: fruit('Fresh whole lemons for the kitchen, for drinks and for pickles.', ['Fresh fruit sale', 'Juice and drinks', 'Pickles']),
    Mango: fruit('Fresh whole mangoes. Tell us the variety and how ripe they should be.', ['Fresh fruit sale', 'Juice and pulp', 'Pickles and chutneys']),
    'Mature Coconut (Brown Coconut)': { productDescription: 'Mature brown coconuts with firm white flesh.', uses: ['Grated coconut', 'Coconut milk', 'Coconut oil'], form: 'Whole, husked', ask: 'size, weight and packing' },
    'Tender Coconut (Green Coconut)': { productDescription: 'Young green coconuts for drinking the water.', uses: ['Coconut water', 'Soft coconut flesh'], form: 'Whole, green', ask: 'size, water content and packing' },
    '1121 Basmati Steam': { productDescription: 'Extra-long basmati grains, steamed before milling.', uses: ['Biryani and pilaf', 'Restaurants and catering', 'Retail packs'], form: 'Milled rice, steamed', ask: 'grain length, broken grains and moisture' },
    'IR 64 Rice': { productDescription: 'A long-grain, non-basmati rice for everyday cooking.', uses: ['Everyday cooking', 'Catering', 'Wholesale'], form: 'Milled rice', ask: 'raw or parboiled, broken grains and moisture' },
    'Golden Sella': { productDescription: 'Parboiled basmati with a golden colour. The grains stay separate after cooking.', uses: ['Biryani and pilaf', 'Restaurants and catering', 'Retail packs'], form: 'Milled rice, parboiled', ask: 'grain length, broken grains and moisture' },
};
