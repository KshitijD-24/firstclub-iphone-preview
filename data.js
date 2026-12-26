/* FirstClub Discover — DEMO DATA
   Everything here is sample content: prices, stock, dates, engagement numbers
   and videos are not real. Swap this file for API responses later — the UI
   only reads these arrays. */

const U = (id, w = 480, extra = '') => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70${extra}`;

const IM = {
  straw: '1464965911861-746a04b4bca6', almond: '1508061253366-f7da158b6d46', oj: '1600271886742-f049cd451bba',
  yog: '1488477181946-6428a0291777', choc: '1549007994-cb92caebd54b',
  dates: '1593904308074-b5ef6e5bd1b5', icecoffee: '1461023058943-07fcbe16d735',
  cookies: '1499636136210-6f4ee915583e', milk: '1563636619-e9143da7973b',
  avocado: '1523049673857-eb18f1d7b578', banana: '1571771894821-ce9b6c11b08e', bread: '1509440159596-0249088772ff',
  eggs: '1582722872445-44dc5f7e3c8f', beans: '1559056199-641a0ac8b55e', croissant: '1555507036-ab1f4038808a',
  smoothie: '1505252585461-04db1eb84625', tea: '1544787219-7f47ccb76574', cake: '1578985545062-69928b1d9587',
  produce: '1542838132-92c53300491e', breakfast: '1533089860892-a7c6f0a88666', chips: '1566478989037-eec170784d0b',
  salad: '1512621776951-a57141f2eefd', coffee: '1495474472287-4d71bcdd2085', pancakes: '1567620905732-2d1ec7ab7445',
  party: '1530103862676-de8c9debad1d', xmas: '1512389142860-9c449e58a543', rain: '1534274988757-a28bf1a57c17',
  wellness: '1490645935967-10de6ba17061', kidscookies: '1558961363-fa8fdf82db35', toast: '1541519227354-08fa5d50c44d',
  veg: '1540420773420-3366772f4999', fireworks: '1467810563316-b5476525c0f9',
  redapples: '1560806887-1e4cd0b6cbd6', apples: '1567306226416-28f0efdc88ce', applepack: '1619546813926-a78fa6372cd2',
  noodles: '1612929633738-8fe44f7ec841', wheat: '1574323347407-f5e1ad6d020b', fruitveg: '1610348725531-843dff563e2c'
};
// Keys without a verified matching photo: these fall back to illustrated tiles.
IM.honey = IM.nuts = IM.granola = IM.diwali = null;
IM.latte = IM.coffee;

const CAT = {
  'Fruits & Vegetables': { tint: '#FCE9E6', shelf: '2–4 days, refrigerate', origin: 'India' },
  'Dry Fruits & Nuts': { tint: '#F6EEDF', shelf: '6 months, store airtight', origin: 'Imported / India' },
  'Beverages': { tint: '#FFF1DC', shelf: 'See pack', origin: 'India' },
  'Pantry': { tint: '#FFF4D6', shelf: '12 months', origin: 'India' },
  'Dairy & Eggs': { tint: '#E9F1FB', shelf: '5–7 days, refrigerate', origin: 'India' },
  'Snacks & Sweets': { tint: '#F3E9E2', shelf: '6 months', origin: 'India' },
  'Breakfast & Cereals': { tint: '#F4EEDF', shelf: '6 months', origin: 'India' },
  'Bakery': { tint: '#F7EBDD', shelf: '3–5 days', origin: 'India' },
  'Staples': { tint: '#F2EFE2', shelf: '9 months', origin: 'India' },
  'Packaged Food': { tint: '#FFF3D9', shelf: '9 months', origin: 'India' }
};
const CAT_LABEL = { 'Bakery': 'Bread & Bakery' };

// P(id, name, brand, size, mrp, price, stock, category, emoji, imageKey, extra)
const P = (id, name, brand, size, mrp, price, stock, cat, emoji, img, x = {}) =>
  ({ id, name, brand, size, mrp, price, stock, cat, emoji, img: img ? IM[img] : null, trend: 0, added: '2026-09-01', ...x });

const PRODUCTS = [
  P('strawberries', 'Fresh Strawberries', 'FirstClub Fresh', '200 g', 149, 119, 24, 'Fruits & Vegetables', '🍓', 'straw', { tag: 'Deal of the day', offer: 'limited', trend: 580, added: '2026-10-30', desc: 'Sweet, juicy strawberries, sorted and packed fresh every morning.', tags: ['berries', 'fruit', 'fresh'] }),
  P('almonds', 'Premium California Almonds', 'FirstClub Select', '250 g', 399, 319, 40, 'Dry Fruits & Nuts', '🌰', 'almond', { tag: 'Buy 2, save more', offer: 'bmsm', trend: 640, added: '2026-10-12', desc: 'Large, crunchy California almonds — great for snacking and baking.', ingr: 'Almonds.', tags: ['nuts', 'healthy'] }),
  P('cp-juice', 'Cold Pressed Orange Juice', 'FirstClub Kitchen', '250 ml', 120, 99, 15, 'Beverages', '🍊', 'oj', { tag: 'Limited time', offer: 'limited', trend: 540, added: '2026-10-25', desc: 'Pressed from fresh oranges. No added sugar or preservatives.', ingr: 'Orange juice (100%).', tags: ['juice', 'healthy'] }),
  P('honey', 'Organic Wild Honey', 'FirstClub Select', '500 g', 450, 349, 8, 'Pantry', '🍯', 'honey', { tag: 'Weekly deal', trend: 410, added: '2026-09-18', desc: 'Raw, unprocessed wild honey with a rich floral taste.', ingr: 'Honey (100%).', tags: ['healthy', 'sweetener'] }),
  P('greek-yogurt', 'Greek Yogurt – Blueberry', 'Epigamia', '90 g', 60, 48, 30, 'Dairy & Eggs', '🫐', 'yog', { tag: 'Buy more, save more', offer: 'bmsm', trend: 590, added: '2026-10-05', desc: 'Thick, creamy Greek yogurt with real blueberry.', ingr: 'Milk solids, blueberry, sugar, active cultures.', tags: ['yogurt', 'protein', 'healthy'] }),
  P('dark-choc', '71% Dark Chocolate', 'The Whole Truth', '80 g', 250, 199, 20, 'Snacks & Sweets', '🍫', 'choc', { tag: 'Weekly deal', trend: 1580, added: '2026-10-20', desc: 'Intense dark chocolate with a clean ingredient list.', ingr: 'Cocoa mass, cocoa butter, raw cane sugar.', tags: ['chocolate', 'dessert'] }),
  P('dates', 'Premium Medjool Dates', 'FirstClub Select', '400 g', 599, 449, 18, 'Dry Fruits & Nuts', '🌴', null, { tag: 'Festive pick', trend: 1840, added: '2026-10-15', desc: 'Soft, caramel-like Medjool dates.', ingr: 'Dates.', tags: ['festive', 'healthy'] }),
  P('yb-protein', 'Protein Bar – Chocolate Brownie', 'Yoga Bar', '60 g', 100, 90, 50, 'Snacks & Sweets', '🍫', null, { trend: 1450, added: '2026-10-01', desc: 'A chewy protein bar for workouts and busy days.', tags: ['protein', 'healthy', 'snack'] }),
  P('cold-coffee', 'Classic Cold Coffee', 'FirstClub Cafe', '200 ml', 140, 119, 22, 'Beverages', '🧋', 'icecoffee', { trend: 1210, added: '2026-10-22', desc: 'Smooth, chilled coffee made with our cafe blend.', tags: ['coffee', 'cafe'] }),
  P('mixed-nuts', 'Roasted Mixed Nuts', 'FirstClub Select', '200 g', 349, 279, 26, 'Dry Fruits & Nuts', '🥜', 'nuts', { trend: 980, added: '2026-09-28', desc: 'Lightly roasted almonds, cashews and pistachios.', tags: ['nuts', 'snack', 'healthy'] }),
  P('fresh-juice', 'Fresh Mixed Fruit Juice', 'FirstClub Kitchen', '300 ml', 110, 95, 12, 'Beverages', '🧃', 'smoothie', { trend: 870, added: '2026-10-27', desc: 'A bright blend of seasonal fruits, made daily.', tags: ['juice', 'healthy'] }),
  P('granola', 'Dark Chocolate Granola', 'Yoga Bar', '400 g', 399, 339, 16, 'Breakfast & Cereals', '🥣', 'granola', { trend: 760, added: '2026-09-30', desc: 'Crunchy oat clusters with dark chocolate.', tags: ['breakfast', 'healthy'] }),
  P('cookies', 'Choco Chunk Gourmet Cookies', 'FirstClub Bakery', '200 g', 250, 225, 14, 'Bakery', '🍪', 'cookies', { trend: 690, added: '2026-10-18', desc: 'Buttery cookies loaded with chocolate chunks.', tags: ['dessert', 'kids', 'snack'] }),
  P('amul-butter', 'Pasteurised Butter', 'Amul', '500 g', 285, 275, 35, 'Dairy & Eggs', '🧈', null, { trend: 450, desc: 'Classic salted table butter.', tags: ['breakfast'] }),
  P('amul-milk', 'Taaza Toned Milk', 'Amul', '1 L', 74, 74, 60, 'Dairy & Eggs', '🥛', 'milk', { trend: 520, desc: 'Toned milk for everyday use.', tags: ['breakfast', 'dairy'] }),
  P('amul-cheese', 'Cheese Slices', 'Amul', '200 g', 160, 150, 20, 'Dairy & Eggs', '🧀', null, { trend: 300, desc: 'Processed cheese slices for sandwiches.', tags: ['kids', 'breakfast'] }),
  P('mishti-doi', 'Mishti Doi', 'Epigamia', '85 g', 50, 45, 25, 'Dairy & Eggs', '🍮', null, { trend: 260, added: '2026-10-29', desc: 'Traditional sweet set yogurt.', tags: ['dessert'] }),
  P('greek-plain', 'Greek Yogurt – Plain', 'Epigamia', '400 g', 140, 126, 10, 'Dairy & Eggs', '🥛', null, { trend: 310, desc: 'Unflavoured, high-protein Greek yogurt.', tags: ['protein', 'healthy'] }),
  P('moong-dal', 'Unpolished Moong Dal', 'Tata Sampann', '1 kg', 210, 176, 30, 'Staples', '🫘', null, { trend: 380, desc: 'Unpolished yellow moong dal.', tags: ['staples', 'healthy'] }),
  P('turmeric', 'Turmeric Powder', 'Tata Sampann', '200 g', 92, 80, 40, 'Staples', '🌿', null, { trend: 220, desc: 'Turmeric with natural oils retained.', tags: ['spices', 'wellness'] }),
  P('chana', 'Kabuli Chana', 'Tata Sampann', '500 g', 120, 108, 18, 'Staples', '🫘', null, { trend: 150, desc: 'Large, creamy chickpeas.', tags: ['staples'] }),
  P('aamras', 'Aamras Mango Drink', 'Paper Boat', '250 ml', 40, 35, 48, 'Beverages', '🥭', null, { trend: 410, desc: 'Thick mango drink inspired by the classic aamras.', tags: ['kids', 'drinks'] }),
  P('jaljeera', 'Jaljeera', 'Paper Boat', '250 ml', 40, 36, 30, 'Beverages', '🍋', null, { trend: 180, desc: 'Tangy, spiced cumin cooler.', tags: ['drinks'] }),
  P('yb-muesli', 'Fruit & Nut Muesli', 'Yoga Bar', '400 g', 349, 299, 12, 'Breakfast & Cereals', '🥣', null, { trend: 290, desc: 'Whole-grain muesli with fruit and nuts.', tags: ['breakfast', 'healthy'] }),
  P('twt-pb', 'Unsweetened Peanut Butter', 'The Whole Truth', '325 g', 449, 399, 15, 'Pantry', '🥜', null, { trend: 340, added: '2026-10-26', desc: 'Just roasted peanuts. Nothing else.', ingr: 'Roasted peanuts.', tags: ['protein', 'breakfast'] }),
  P('twt-bar', 'Protein Bar – Double Cocoa', 'The Whole Truth', '52 g', 110, 99, 40, 'Snacks & Sweets', '🍫', null, { trend: 360, desc: 'Protein bar made with dates and cocoa.', tags: ['protein', 'healthy'] }),
  P('avocado', 'Hass Avocado', 'FirstClub Fresh', '2 pcs', 299, 249, 9, 'Fruits & Vegetables', '🥑', 'avocado', { trend: 330, desc: 'Creamy Hass avocados, ready in 1–2 days.', tags: ['breakfast', 'healthy'] }),
  P('bananas', 'Robusta Bananas', 'FirstClub Fresh', '6 pcs', 70, 59, 40, 'Fruits & Vegetables', '🍌', 'banana', { trend: 470, desc: 'Naturally sweet bananas.', tags: ['breakfast', 'kids', 'fruit'] }),
  P('bread', 'Multigrain Sourdough', 'FirstClub Bakery', '400 g', 160, 145, 12, 'Bakery', '🍞', 'bread', { trend: 400, desc: 'Slow-fermented multigrain loaf.', tags: ['breakfast'] }),
  P('eggs', 'Farm Fresh Brown Eggs', 'FirstClub Fresh', '6 pcs', 99, 89, 30, 'Dairy & Eggs', '🥚', 'eggs', { trend: 430, desc: 'Brown eggs from farm-raised hens.', tags: ['breakfast', 'protein'] }),
  P('beans', 'Single Origin Coffee Beans', 'FirstClub Cafe', '250 g', 650, 520, 10, 'Beverages', '☕', 'beans', { offer: 'limited', tag: 'Limited time', trend: 270, added: '2026-10-31', desc: 'Medium roast Arabica beans with chocolate notes.', tags: ['coffee', 'cafe'] }),
  P('croissant', 'Butter Croissant', 'FirstClub Bakery', '2 pcs', 180, 160, 6, 'Bakery', '🥐', 'croissant', { trend: 250, desc: 'Flaky, all-butter croissants baked daily.', tags: ['cafe', 'breakfast'] }),
  P('makhana', 'Roasted Makhana – Peri Peri', 'FirstClub Kitchen', '90 g', 199, 149, 22, 'Snacks & Sweets', '🍿', null, { offer: 'bmsm', tag: 'Buy 2, save more', trend: 420, desc: 'Light, crunchy fox nuts with peri peri.', tags: ['snack', 'healthy'] }),
  P('baked-chips', 'Baked Potato Chips', 'FirstClub Kitchen', '100 g', 99, 79, 30, 'Snacks & Sweets', '🥔', 'chips', { trend: 300, desc: 'Baked, not fried — lightly salted.', tags: ['snack', 'party'] }),
  P('hot-choc', 'Hot Chocolate Mix', 'FirstClub Cafe', '200 g', 299, 239, 14, 'Beverages', '🍫', null, { trend: 230, added: '2026-11-01', desc: 'Rich cocoa mix for cosy evenings.', tags: ['cafe', 'winter', 'dessert'] }),
  P('masala-chai', 'Masala Chai Blend', 'FirstClub Cafe', '250 g', 260, 219, 20, 'Beverages', '🍵', null, { trend: 350, desc: 'Assam tea with ginger, cardamom and clove.', tags: ['tea', 'winter', 'monsoon'] }),
  P('kaju-katli', 'Kaju Katli', 'FirstClub Kitchen', '250 g', 450, 399, 12, 'Snacks & Sweets', '🍬', null, { tag: 'Festive pick', trend: 440, added: '2026-10-20', desc: 'Classic cashew fudge with silver leaf.', ingr: 'Cashew, sugar, ghee, edible silver leaf.', tags: ['festive', 'dessert'] }),
  P('dryfruit-box', 'Festive Dry Fruit Gift Box', 'FirstClub Select', '500 g', 1299, 999, 7, 'Dry Fruits & Nuts', '🎁', null, { tag: 'Festive pick', offer: 'limited', trend: 390, added: '2026-10-18', desc: 'Almonds, cashews, pistachios and raisins in a gift box.', tags: ['festive', 'gift'] }),
  P('plum-cake', 'Rich Plum Cake', 'FirstClub Bakery', '400 g', 499, 449, 10, 'Bakery', '🎂', null, { trend: 160, added: '2026-11-02', desc: 'Moist fruit cake with spices.', tags: ['christmas', 'dessert'] }),
  P('sparkling', 'Sparkling Apple Juice', 'FirstClub Kitchen', '750 ml', 299, 249, 16, 'Beverages', '🍾', null, { trend: 200, desc: 'Non-alcoholic sparkling apple juice.', tags: ['party', 'festive'] }),
  P('nachos', 'Cheese Nachos', 'FirstClub Kitchen', '150 g', 149, 119, 20, 'Snacks & Sweets', '🌮', null, { trend: 280, desc: 'Crunchy corn chips with cheese seasoning.', tags: ['party', 'snack'] }),
  P('salsa', 'Chunky Tomato Salsa', 'FirstClub Kitchen', '250 g', 199, 169, 15, 'Pantry', '🍅', null, { trend: 140, desc: 'Tomato, onion and jalapeño salsa.', tags: ['party', 'dip'] }),
  P('blueberries', 'Fresh Blueberries', 'FirstClub Fresh', '125 g', 349, 299, 0, 'Fruits & Vegetables', '🫐', null, { trend: 210, desc: 'Plump, sweet blueberries.', tags: ['berries', 'fruit', 'healthy'] }),
  P('choc-pastry', 'Chocolate Truffle Pastry', 'FirstClub Bakery', '2 pcs', 220, 199, 8, 'Bakery', '🍰', 'cake', { trend: 240, desc: 'Layers of chocolate sponge and truffle.', tags: ['dessert'] }),
  // Home screen products
  P('green-apple', 'Green Apples', 'FirstClub Fresh', '4 pcs', 199, 149, 20, 'Fruits & Vegetables', '🍏', null, { trend: 380, eta: '15-20', desc: 'Crisp, tangy green apples.', tags: ['fruit', 'apple'] }),
  P('apples', 'Fresh Apples', 'FirstClub Fresh', '1 kg', 199, 149, 26, 'Fruits & Vegetables', '🍎', 'apples', { cutout: 'assets/products/apple-basket.png', catLabel: 'Fresh & Natural', trend: 610, eta: '15-20', desc: 'Juicy, sweet apples for everyday snacking.', tags: ['fruit', 'apple'] }),
  P('red-apples', 'Fresh Red Apples', 'FirstClub Fresh', '4 pcs / approx. 500 g', 168, 149, 18, 'Fruits & Vegetables', '🍎', 'applepack', { trend: 560, eta: '15-20', desc: 'Hand-picked red apples, firm and sweet.', tags: ['fruit', 'apple'] }),
  P('noodles', 'Masala Instant Noodles', 'FirstClub Pantry', 'Pack of 2', 36, 30, 60, 'Packaged Food', '🍜', 'noodles', { trend: 480, desc: 'Quick-cooking masala noodles, ready in minutes.', tags: ['snack', 'noodles'] }),
  P('fresh-milk', 'Fresh Milk', 'FirstClub Fresh', '500 ml', 38, 32, 40, 'Dairy & Eggs', '🥛', 'milk', { trend: 540, eta: '15-20', desc: 'Pasteurised full-cream milk, delivered chilled.', tags: ['dairy', 'breakfast'] }),
  P('atta', 'Whole Wheat Atta', 'FirstClub Staples', '5 kg', 270, 239, 25, 'Staples', '🌾', 'wheat', { trend: 460, desc: 'Stone-ground whole wheat flour for soft rotis.', tags: ['staples', 'flour'] }),
  P('paneer', 'Fresh Paneer', 'FirstClub Fresh', '200 g', 95, 85, 15, 'Dairy & Eggs', '🧀', null, { trend: 430, desc: 'Soft, fresh malai paneer.', tags: ['dairy', 'protein'] }),
  P('butter-cookies', 'Butter Cookies', 'FirstClub Bakery', '200 g', 60, 45, 35, 'Bakery', '🍪', null, { trend: 350, desc: 'Crisp, buttery tea-time cookies.', tags: ['snack', 'cookies'] }),
  P('sunflower-oil', 'Sunflower Oil', 'FirstClub Staples', '1 L', 180, 159, 30, 'Staples', '🌻', null, { trend: 300, desc: 'Light, refined sunflower oil for everyday cooking.', tags: ['staples', 'oil'] })
];

// Transparent product cut-outs (free Pixabay photos, trimmed) — these rise above the card arch.
// Products not listed fall back to their illustration.
['strawberries', 'almonds', 'cp-juice', 'honey', 'dark-choc', 'dates', 'cold-coffee', 'mixed-nuts', 'fresh-juice', 'cookies',
  'amul-butter', 'moong-dal', 'turmeric', 'aamras', 'jaljeera', 'twt-bar', 'avocado', 'bananas', 'bread', 'eggs', 'beans', 'makhana',
  'baked-chips', 'hot-choc', 'masala-chai', 'dryfruit-box', 'blueberries', 'choc-pastry', 'green-apple', 'red-apples', 'noodles',
  'atta', 'butter-cookies', 'sunflower-oil'
].forEach(id => { const p = PRODUCTS.find(x => x.id === id); if (p && !p.cutout) p.cutout = `assets/products/${id}.webp`; });
/* ---------- Products & images from the Figma file ---------- */
PRODUCTS.push(
  P('tomatoes', 'Fresh Tomatoes', 'FirstClub Fresh', '500 g', 40, 32, 30, 'Fruits & Vegetables', '🍅', null, { trend: 420, eta: '15-20', tags: ['vegetables'], desc: 'Juicy, ripe tomatoes for everyday cooking.' }),
  P('wavy-chips', 'Wavy Potato Chips', "Clancy's", '52 g', 20, 18, 40, 'Snacks & Sweets', '🥔', null, { trend: 380, tags: ['snack', 'chips'], desc: 'Crunchy wavy-cut potato chips.' }),
  P('aashirvaad-atta', 'Shudh Chakki Atta', 'Aashirvaad', '5 kg', 285, 259, 25, 'Staples', '🌾', null, { trend: 520, tags: ['staples', 'flour'], desc: 'Whole wheat atta for soft rotis.' }),
  P('kettle-chips', 'Kettle Cooked Chips', 'Kettle Studio', '113 g', 99, 85, 20, 'Snacks & Sweets', '🥔', null, { trend: 300, tags: ['snack', 'chips'], desc: 'Hand-cooked kettle chips with a hearty crunch.' }),
  P('coffee-jar', 'Instant Coffee', 'FirstClub Cafe', '100 g', 349, 299, 18, 'Beverages', '☕', null, { trend: 340, tags: ['coffee', 'cafe'], desc: 'Rich instant coffee granules.' }),
  P('handwash', 'Handwash Refill', 'FirstClub Home', '800 ml', 199, 149, 22, 'Home Care', '🧴', null, { trend: 210, tags: ['cleaning', 'home'], desc: 'Gentle, fresh-scented handwash refill pack.' }),
  P('dog-food', 'Baked Dog Food', 'henlo', '1 kg', 549, 479, 12, 'Pet Care', '🐶', null, { trend: 190, tags: ['pet'], desc: 'Baked, nutritious food for happy dogs.' }),
  P('shampoo', 'Daily Care Shampoo', 'FirstClub Care', '340 ml', 299, 249, 16, 'Personal Care', '🧴', null, { trend: 170, tags: ['personal'], desc: 'Mild shampoo for everyday use.' }),
  P('tissues', 'Facial Tissues', 'FirstClub Home', '200 pulls', 120, 99, 30, 'Home Care', '🧻', null, { trend: 160, tags: ['home', 'paper'], desc: 'Soft 2-ply facial tissues.' }),
  // Cafe (FirstClub Cafe kitchen)
  P('cafe-classic-coffee', 'Nescafé Classic Coffee', 'FirstClub Cafe', '50 g', 349, 299, 25, 'Cafe', '☕', null, { cafe: 'coffee', tags: ['coffee', 'cafe'], desc: 'Classic hot coffee, served with a buttery croissant on the side.' }),
  P('cafe-cappuccino', 'Classic Cappuccino', 'FirstClub Cafe', '180 ml', 160, 139, 40, 'Cafe', '☕', null, { cafe: 'coffee', tags: ['coffee', 'cafe'], desc: 'Velvety cappuccino with latte art.' }),
  P('cafe-cappuccino-croissant', '1 Classic Cappuccino (180 ml) + 1 Butter Croissant', 'FirstClub Cafe', '1 unit', 218, 179, 30, 'Cafe', '🥐', null, { cafe: 'croissants', combo: 'Breakfast Combo', tags: ['coffee', 'cafe', 'combo'], desc: 'Our most-loved breakfast pairing.' }),
  P('cafe-juice-sandwich', 'Fresh Orange Juice + Grilled Sandwich', 'FirstClub Cafe', '1 unit', 249, 199, 20, 'Cafe', '🥪', null, { cafe: 'sandwiches', combo: 'Lunch Combo', tags: ['juice', 'cafe', 'combo'], desc: 'Fresh-pressed juice with a grilled veg sandwich.' }),
  P('cafe-smoothie-bun', 'Green Smoothie + Sesame Bun', 'FirstClub Cafe', '1 unit', 229, 189, 18, 'Cafe', '🥤', null, { cafe: 'smoothies', combo: 'Healthy Combo', tags: ['smoothie', 'cafe', 'combo'], desc: 'A refreshing green smoothie with a soft bun.' }),
  P('cafe-coffee-cookie', 'Hot Coffee + Choco Chip Cookie', 'FirstClub Cafe', '1 unit', 179, 149, 26, 'Cafe', '🍪', null, { cafe: 'coffee', combo: 'Snack Combo', tags: ['coffee', 'cafe', 'combo', 'dessert'], desc: 'The perfect afternoon pick-me-up.' }),
  P('cafe-latte-brownie', 'Iced Latte + Fudge Brownie', 'FirstClub Cafe', '1 unit', 259, 219, 16, 'Cafe', '🧋', null, { cafe: 'coolers', combo: 'Sweet Combo', tags: ['coffee', 'cafe', 'combo', 'dessert'], desc: 'Chilled latte with a rich brownie.' }),
  P('cafe-fruit-sandwich', 'Fruit Cream Sandwich', 'FirstClub Cafe', '2 pcs', 180, 159, 14, 'Cafe', '🍓', null, { cafe: 'sandwiches', tags: ['cafe', 'dessert'], desc: 'Fresh fruit and whipped cream in soft bread.' })
);
CAT['Home Care'] = { tint: '#E8F1F8', shelf: '24 months', origin: 'India' };
CAT['Pet Care'] = { tint: '#F6EEDF', shelf: '12 months', origin: 'India' };
CAT['Personal Care'] = { tint: '#F1EAF6', shelf: '24 months', origin: 'India' };
CAT['Cafe'] = { tint: '#F3E9E2', shelf: 'Best fresh', origin: 'FirstClub Cafe' };

// Figma product images override the earlier stock cut-outs
const FIG_IMG = {
  apples: 'assets/figma/p-apple-basket.png', 'red-apples': 'assets/products/fig-red-apples.webp', tomatoes: 'assets/products/fig-tomatoes.webp',
  'cold-coffee': 'assets/products/fig-iced-coffee.webp', noodles: 'assets/products/fig-maggi.webp', 'wavy-chips': 'assets/products/fig-wavy-chips.webp',
  bananas: 'assets/products/fig-bananas.webp', 'fresh-milk': 'assets/products/fig-chitale-milk.webp', bread: 'assets/products/fig-bread.webp',
  eggs: 'assets/products/fig-eggs.webp', 'aashirvaad-atta': 'assets/products/fig-aashirvaad-atta.webp', atta: 'assets/products/fig-whole-wheat-atta.webp',
  'kettle-chips': 'assets/products/fig-kettle-chips.webp', paneer: 'assets/products/fig-paneer.webp', 'coffee-jar': 'assets/products/fig-coffee-jar.webp',
  handwash: 'assets/products/fig-handwash.webp', 'sunflower-oil': 'assets/products/fig-sunflower-oil.webp', 'dog-food': 'assets/products/fig-dog-food.webp',
  shampoo: 'assets/products/fig-shampoo.webp', tissues: 'assets/products/fig-tissues.webp', 'butter-cookies': 'assets/products/fig-butter-cookies.webp',
  'cafe-classic-coffee': 'assets/products/fig-cafe-coffee-croissant.webp', 'cafe-cappuccino': 'assets/products/fig-cafe-cappuccino.webp',
  'cafe-cappuccino-croissant': 'assets/figma/p-combo-coffee-croissant.png', 'cafe-juice-sandwich': 'assets/products/fig-cafe-juice-sandwich.webp',
  'cafe-smoothie-bun': 'assets/products/fig-cafe-smoothie-bun.webp', 'cafe-coffee-cookie': 'assets/products/fig-cafe-coffee-cookie.webp',
  'cafe-latte-brownie': 'assets/products/fig-cafe-latte-brownie.webp', 'cafe-fruit-sandwich': 'assets/products/fig-cafe-fruit-sandwich.webp',
  croissant: 'assets/products/fig-cafe-croissant.webp'
};
Object.entries(FIG_IMG).forEach(([id, src]) => { const p = PRODUCTS.find(x => x.id === id); if (p) { p.cutout = src; p.glass = false; } });
Object.assign(PRODUCTS.find(p => p.id === 'bread'), { name: 'Sliced White Bread', brand: 'Moreish', size: '400 g', mrp: 50, price: 45 });
Object.assign(PRODUCTS.find(p => p.id === 'fresh-milk'), { name: 'Full Cream Milk', brand: 'Chitale' });
Object.assign(PRODUCTS.find(p => p.id === 'paneer'), { brand: 'Farm Connect' });
Object.assign(PRODUCTS.find(p => p.id === 'butter-cookies'), { name: '20-20 Gold Butter Cookies', brand: 'Parle', size: '200 g', mrp: 60, price: 45 });
Object.assign(PRODUCTS.find(p => p.id === 'noodles'), { name: 'Masala Instant Noodles', brand: 'Maggi' });
Object.assign(PRODUCTS.find(p => p.id === 'croissant'), { cafe: 'croissants' });

// See-through glass/bottle cut-outs: the card hides its handle slot behind these.
['sunflower-oil', 'jaljeera', 'cp-juice', 'fresh-juice'].forEach(id => { const p = PRODUCTS.find(x => x.id === id); if (p) p.glass = true; });

const BRANDS = [
  { id: 'amul', name: 'Amul', desc: 'Everyday dairy staples — milk, butter and cheese.', label: 'Dairy deals', color: '#1E5BB8', tint: '#E6EEFB', img: IM.milk, feature: 'amul-milk', promo: { title: 'Dairy Essentials Week', sub: 'Stock up on butter, cheese and milk.' } },
  { id: 'epigamia', name: 'Epigamia', desc: 'Greek yogurt and dairy snacks for everyday goodness.', label: 'Up to 20% off', color: '#6E3A92', tint: '#F1E8F7', img: IM.yog, feature: 'greek-yogurt', promo: { title: 'Greek Yogurt Fest', sub: 'Thick, creamy and high in protein.' } },
  { id: 'tata-sampann', name: 'Tata Sampann', desc: 'Unpolished pulses and spices for wholesome meals.', label: 'Pantry staples', color: '#A8431C', tint: '#FBEDE6', img: IM.veg, feature: 'moong-dal', promo: { title: 'Pantry Restock', sub: 'Dals and spices for the month.' } },
  { id: 'paper-boat', name: 'Paper Boat', desc: 'Traditional Indian drinks with a nostalgic twist.', label: 'Sponsored', sponsored: true, color: '#B57A08', tint: '#FBF2DD', img: null, emoji: '🥭', feature: 'aamras', promo: { title: 'Taste of Childhood', sub: 'Aamras, jaljeera and more.' } },
  { id: 'yoga-bar', name: 'Yoga Bar', desc: 'Protein bars, muesli and wholesome snacking.', label: 'New flavours', color: '#C22D62', tint: '#FBE8EF', img: IM.granola, feature: 'yb-protein', promo: { title: 'Fuel Your Day', sub: 'Bars, granola and muesli.' } },
  { id: 'the-whole-truth', name: 'The Whole Truth', desc: 'Clean-label snacks with nothing to hide.', label: 'Clean label', color: '#1F1F1F', tint: '#EEEEEA', img: IM.choc, feature: 'dark-choc', promo: { title: 'No Hidden Ingredients', sub: 'Chocolate, bars and nut butters.' } },
  { id: 'firstclub-bakery', name: 'FirstClub Bakery', desc: 'Breads, cookies and pastries baked fresh.', isNew: true, color: '#075B35', tint: '#DDF1D9', img: IM.croissant, feature: 'croissant', promo: { title: 'Fresh from the Oven', sub: 'Baked every morning.' } },
  { id: 'firstclub-kitchen', name: 'FirstClub Kitchen', desc: 'Small-batch snacks, dips and juices.', isNew: true, color: '#004426', tint: '#DDF1D9', img: IM.chips, feature: 'makhana', promo: { title: 'Snack Smarter', sub: 'Small-batch, big flavour.' } }
];

const COLLECTIONS = [
  { id: 'breakfast-essentials', title: 'Breakfast Essentials', subtitle: 'Start every morning right.', img: IM.breakfast, curated: true, desc: 'Breads, eggs, dairy and toppings for an easy, delicious breakfast.', products: ['bread', 'eggs', 'amul-butter', 'amul-milk', 'granola', 'honey', 'greek-yogurt', 'bananas', 'cp-juice'] },
  { id: 'healthy-snacking', title: 'Healthy Snacking', subtitle: 'Guilt-free munchies.', img: IM.salad, curated: true, desc: 'Nuts, makhana and protein bars to keep you going between meals.', products: ['makhana', 'almonds', 'mixed-nuts', 'yb-protein', 'twt-bar', 'granola'] },
  { id: 'weekend-party', title: 'Weekend Party Picks', subtitle: 'Host like a pro.', img: IM.party, curated: true, desc: 'Chips, dips, drinks and sweet treats for a fun get-together.', products: ['nachos', 'salsa', 'baked-chips', 'sparkling', 'cookies', 'cold-coffee'] },
  { id: 'cafe-at-home', title: 'Cafe at Home', subtitle: 'Your favourite brew, your way.', img: IM.latte, curated: true, desc: 'Coffee beans, cold coffee and bakes for a cafe moment at home.', products: ['beans', 'cold-coffee', 'croissant', 'cookies', 'amul-milk', 'hot-choc'] },
  { id: 'kids-favourites', title: "Kids' Favourite Snacks", subtitle: 'Lunchbox-approved.', img: IM.kidscookies, curated: true, desc: 'Fun, tasty snacks and drinks kids love.', products: ['cookies', 'dark-choc', 'aamras', 'amul-cheese', 'bananas', 'amul-milk'] },
  { id: 'monsoon-must-haves', title: 'Monsoon Must-Haves', subtitle: 'Chai, pakode and cosy vibes.', img: IM.rain, curated: true, desc: 'Comfort snacks and warm drinks for rainy days.', products: ['masala-chai', 'makhana', 'baked-chips', 'hot-choc', 'jaljeera'] },
  { id: 'everyday-wellness', title: 'Everyday Wellness', subtitle: 'Small swaps, big difference.', img: IM.wellness, curated: true, desc: 'Wholesome staples for everyday nutrition.', products: ['honey', 'turmeric', 'almonds', 'greek-plain', 'moong-dal', 'dates', 'blueberries'] },
  { id: 'sweet-cravings', title: 'Sweet Cravings', subtitle: 'Treat yourself.', img: IM.cake, curated: true, desc: 'Chocolate, mithai and bakes for when only sweet will do.', products: ['dark-choc', 'kaju-katli', 'cookies', 'choc-pastry', 'dates', 'mishti-doi'] },
  // Campaign collections (not shown in the curated list)
  { id: 'fresh-picks', title: 'Fresh Picks', subtitle: 'Fresh favourites at better prices.', img: IM.produce, desc: 'Fruits and fresh foods picked for the Freshness Festival.', products: ['strawberries', 'avocado', 'bananas', 'blueberries', 'cp-juice', 'fresh-juice', 'eggs'] },
  { id: 'snack-time', title: 'Snack Time', subtitle: 'Something for every craving.', img: IM.chips, desc: 'Crunchy, sweet and savoury snacks.', products: ['makhana', 'baked-chips', 'nachos', 'cookies', 'dark-choc', 'mixed-nuts'] },
  { id: 'diwali-specials', title: 'Diwali Specials', subtitle: 'Sweets and festive gifting.', img: IM.diwali, desc: 'Mithai, dry fruits and festive treats.', products: ['kaju-katli', 'dryfruit-box', 'dates', 'almonds', 'mixed-nuts', 'sparkling'] },
  { id: 'winter-warmers', title: 'Winter Warmers', subtitle: 'Cosy comfort in every cup.', img: IM.tea, desc: 'Warm drinks and comforting treats.', products: ['hot-choc', 'masala-chai', 'honey', 'dates', 'plum-cake', 'almonds'] },
  { id: 'christmas-treats', title: 'Christmas Treats', subtitle: 'Festive bakes and cookies.', img: IM.xmas, desc: 'Plum cakes, cookies and festive bakes.', products: ['plum-cake', 'cookies', 'choc-pastry', 'hot-choc', 'sparkling'] },
  { id: 'party-picks', title: 'Celebration Picks', subtitle: 'Ring in the new year.', img: IM.fireworks, desc: 'Drinks and snacks for celebrations.', products: ['sparkling', 'nachos', 'salsa', 'baked-chips', 'dark-choc'] }
];

const TERMS = [
  'Prices and offers may change without notice.',
  'Offers valid while stocks last.',
  'Campaign discounts cannot be combined with other coupons.',
  'FirstClub may change or withdraw this campaign at any time.'
];

const CAMPAIGNS = [
  { id: 'freshness-festival', title: 'Freshness Festival', headline: 'Fresh Picks, Better Prices', subtitle: 'Discover fresh favourites at exciting prices.', cta: 'Explore Now', img: IM.produce, emoji: '🥬', collection: 'fresh-picks', related: ['breakfast-essentials', 'everyday-wellness'], type: 'offer', featured: true, start: '2026-10-25', end: '2027-01-31', desc: 'A celebration of fresh produce — berries, avocados, juices and more at festival prices.' },
  { id: 'breakfast-specials', title: 'Breakfast Specials', headline: 'Make Mornings Delicious', subtitle: 'Your breakfast favourites, all in one place.', cta: 'Shop Breakfast', img: IM.pancakes, emoji: '🥞', collection: 'breakfast-essentials', related: ['cafe-at-home'], type: 'collection', featured: true, start: '2026-11-01', end: '2027-01-31', desc: 'Everything for a good morning — from sourdough and eggs to granola and juice.' },
  { id: 'snack-time', title: 'Snack Time', headline: 'Little Treats, Big Smiles', subtitle: 'Discover something delicious for every craving.', cta: 'Explore Snacks', img: IM.chips, emoji: '🍿', collection: 'snack-time', related: ['healthy-snacking', 'kids-favourites'], type: 'offer', featured: true, start: '2026-11-01', end: '2027-01-31', desc: 'Sweet, salty or crunchy — snacks for every mood, with offers on our favourites.' },
  { id: 'healthy-living', title: 'Healthy Living', headline: 'Good Food, Better You', subtitle: 'Discover healthier everyday choices.', cta: 'Explore Collection', img: IM.salad, emoji: '🥗', collection: 'everyday-wellness', related: ['healthy-snacking'], type: 'collection', featured: true, start: '2026-10-01', end: '2027-01-31', desc: 'Simple, wholesome swaps for everyday wellness.' },
  { id: 'cafe-specials', title: 'Cafe Specials', headline: 'Your Cafe Favourites', subtitle: 'Great coffee and freshly made treats.', cta: 'Explore Cafe', img: IM.coffee, emoji: '☕', collection: 'cafe-at-home', related: ['sweet-cravings'], type: 'offer', featured: true, start: '2026-11-01', end: '2027-01-31', desc: 'Coffee beans, cold coffee and fresh bakes from FirstClub Cafe.' },
  // Seasonal
  { id: 'diwali', title: 'Diwali Specials', headline: 'Celebrate the Festival of Lights', subtitle: 'Sweets, dry fruits and festive gifting.', cta: 'Explore Specials', img: IM.diwali, emoji: '🪔', collection: 'diwali-specials', related: ['sweet-cravings'], seasonal: true, start: '2026-10-15', end: '2026-11-12', desc: 'Mithai, dry fruit gift boxes and festive treats for Diwali.' },
  { id: 'winter-warmers', title: 'Winter Warmers', headline: 'Cosy Up This Winter', subtitle: 'Hot chocolate, chai and comfort food.', cta: 'Explore Specials', img: IM.tea, emoji: '🧣', collection: 'winter-warmers', related: ['cafe-at-home'], seasonal: true, start: '2026-11-01', end: '2027-02-15', desc: 'Warm drinks and comforting treats for chilly days.' },
  { id: 'christmas', title: 'Christmas Treats', headline: 'Early Access: Christmas Bakes', subtitle: 'Plum cakes, cookies and festive bakes.', cta: 'Explore Specials', img: IM.xmas, emoji: '🎄', collection: 'christmas-treats', related: ['sweet-cravings'], seasonal: true, start: '2026-11-01', end: '2026-12-26', desc: 'Get ahead of the season with plum cakes, cookies and festive bakes.' },
  { id: 'new-year', title: 'New Year Celebrations', headline: 'Ring in the New Year', subtitle: 'Party drinks and snacks.', cta: 'Explore Specials', img: IM.fireworks, emoji: '🎆', collection: 'party-picks', seasonal: true, start: '2026-12-20', end: '2027-01-02', desc: 'Everything for your celebrations.' },
  { id: 'holi', title: 'Holi Celebration', headline: 'Colours & Flavours', subtitle: 'Thandai, gujiya and festive snacks.', cta: 'Explore Specials', img: null, emoji: '🎨', collection: 'party-picks', seasonal: true, start: '2027-02-25', end: '2027-03-08', desc: 'Festive treats for Holi.' },
  { id: 'summer', title: 'Summer Essentials', headline: 'Stay Cool', subtitle: 'Juices, coolers and fresh fruit.', cta: 'Explore Specials', img: null, emoji: '☀️', collection: 'fresh-picks', seasonal: true, start: '2027-04-01', end: '2027-06-30', desc: 'Beat the heat.' },
  { id: 'monsoon', title: 'Monsoon Favourites', headline: 'Rainy Day Comforts', subtitle: 'Chai and crunchy snacks.', cta: 'Explore Specials', img: IM.rain, emoji: '🌧️', collection: 'monsoon-must-haves', seasonal: true, start: '2026-07-01', end: '2026-09-30', desc: 'Comfort food for the rains.' }
].map(c => ({ terms: TERMS, ...c }));

// No real video files are connected — the viewer runs a clearly labelled demo preview.
const VIDEOS = [
  { id: 'breakfast-ideas', title: '15-Second Breakfast Ideas', creator: 'FirstClub Kitchen', dur: 15, views: 24100, likes: 1820, img: IM.toast, cat: 'recipes', caption: 'Avocado toast, yogurt bowls and eggs — three quick breakfasts.', products: ['avocado', 'bread', 'eggs', 'greek-yogurt', 'honey'] },
  { id: 'juice-prep', title: 'Fresh Juice Preparation', creator: 'FirstClub Kitchen', dur: 28, views: 18700, likes: 1240, img: IM.smoothie, cat: 'healthy', caption: 'A bright fruit juice in under a minute.', products: ['cp-juice', 'fresh-juice', 'strawberries', 'bananas'] },
  { id: 'evening-snacks', title: 'Quick Evening Snacks', creator: 'Home Cook Diaries', dur: 22, views: 15200, likes: 980, img: IM.chips, cat: 'recipes', caption: 'Nachos with salsa and peri peri makhana — ready in 5.', products: ['nachos', 'salsa', 'makhana', 'baked-chips'] },
  { id: 'choc-desserts', title: 'Chocolate Dessert Ideas', creator: 'FirstClub Bakery', dur: 35, views: 31400, likes: 2650, img: IM.cake, cat: 'inspiration', caption: 'Three no-bake chocolate desserts.', products: ['dark-choc', 'cookies', 'hot-choc', 'choc-pastry'] },
  { id: 'healthy-swaps', title: 'Healthy Food Swaps', creator: 'FirstClub Kitchen', dur: 30, views: 12900, likes: 870, img: IM.wellness, cat: 'healthy', caption: 'Easy swaps for your everyday snacks.', products: ['granola', 'yb-protein', 'almonds', 'makhana', 'honey'] },
  { id: 'cafe-favourites', title: 'Cafe Favourites', creator: 'FirstClub Cafe', dur: 26, views: 20300, likes: 1530, img: IM.coffee, cat: 'cafe', caption: 'Our baristas’ favourite at-home cold coffee.', products: ['cold-coffee', 'beans', 'croissant', 'amul-milk'] },
  { id: 'yogurt-review', title: 'Greek Yogurt: Taste Test', creator: 'FirstClub Reviews', dur: 40, views: 8600, likes: 540, img: IM.yog, cat: 'reviews', caption: 'We tried the blueberry and plain Greek yogurts.', products: ['greek-yogurt', 'greek-plain', 'mishti-doi'] },
  { id: 'diwali-platter', title: 'Diwali Sweet Platter', creator: 'FirstClub Kitchen', dur: 32, views: 9800, likes: 760, img: IM.diwali, emoji: '🪔', cat: 'inspiration', caption: 'Put together a festive platter in minutes.', products: ['kaju-katli', 'dryfruit-box', 'dates'] },
  // Catalogue-based brand stories use real bundled product photography.
  {"id":"amul-dairy-picks","title":"Amul: Everyday Dairy","creator":"FirstClub Picks","brand":"Amul","dur":22,"views":0,"likes":0,"posterProduct":"amul-butter","tone":"#DDEAF7","cat":"brands","caption":"Discover Pasteurised Butter, Taaza Toned Milk, Cheese Slices. Shop the featured picks below.","products":["amul-butter","amul-milk","amul-cheese"]},
  {"id":"epigamia-yogurt-picks","title":"Epigamia: Yogurt Picks","creator":"FirstClub Picks","brand":"Epigamia","dur":24,"views":0,"likes":0,"posterProduct":"greek-yogurt","tone":"#E8E0F4","cat":"brands","caption":"Discover Greek Yogurt – Blueberry, Mishti Doi, Greek Yogurt – Plain. Shop the featured picks below.","products":["greek-yogurt","mishti-doi","greek-plain"]},
  {"id":"yoga-bar-snack-break","title":"Yoga Bar: Snack Break","creator":"FirstClub Picks","brand":"Yoga Bar","dur":18,"views":0,"likes":0,"posterProduct":"yb-protein","tone":"#F8DCE8","cat":"brands","caption":"Discover Protein Bar – Chocolate Brownie, Dark Chocolate Granola, Fruit & Nut Muesli. Shop the featured picks below.","products":["yb-protein","granola","yb-muesli"]},
  {"id":"whole-truth-cocoa-picks","title":"The Whole Truth: Cocoa Picks","creator":"FirstClub Picks","brand":"The Whole Truth","dur":26,"views":0,"likes":0,"posterProduct":"dark-choc","tone":"#E9DEF4","cat":"brands","caption":"Discover 71% Dark Chocolate, Unsweetened Peanut Butter, Protein Bar – Double Cocoa. Shop the featured picks below.","products":["dark-choc","twt-pb","twt-bar"]},
  {"id":"paper-boat-drinks","title":"Paper Boat: Mango & More","creator":"FirstClub Picks","brand":"Paper Boat","dur":20,"views":0,"likes":0,"posterProduct":"aamras","tone":"#FFE8AF","cat":"brands","caption":"Discover Aamras Mango Drink, Jaljeera. Shop the featured picks below.","products":["aamras","jaljeera"]},
  {"id":"blue-tokai-coffee-corner","title":"Blue Tokai: Coffee Corner","creator":"FirstClub Picks","brand":"Blue Tokai","dur":28,"views":0,"likes":0,"posterProduct":"g-blue-tokai-attikan-estate","tone":"#E4DDCE","cat":"brands","caption":"Discover Blue Tokai Attikan Estate. Shop the featured picks below.","products":["g-blue-tokai-attikan-estate"]},
  {"id":"tata-tea-chai-time","title":"Tata Tea: Chai Time","creator":"FirstClub Picks","brand":"Tata Tea","dur":21,"views":0,"likes":0,"posterProduct":"g-tata-tea-gold","tone":"#F8E8BD","cat":"brands","caption":"Discover Tata Tea Gold. Shop the featured picks below.","products":["g-tata-tea-gold"]},
  {"id":"davidoff-coffee-picks","title":"Davidoff: Instant Coffee Picks","creator":"FirstClub Picks","brand":"Davidoff","dur":19,"views":0,"likes":0,"posterProduct":"g-davidoff-rich-aroma","tone":"#D8E8E5","cat":"brands","caption":"Discover Davidoff Rich Aroma. Shop the featured picks below.","products":["g-davidoff-rich-aroma"]},
  {"id":"britannia-breakfast-picks","title":"Britannia: Bread & Breakfast","creator":"FirstClub Picks","brand":"Britannia","dur":23,"views":0,"likes":0,"posterProduct":"g-britannia-cheese-spread","tone":"#F7E5CE","cat":"brands","caption":"Discover Britannia Cheese Spread, Brown Bread, Rusk Toast. Shop the featured picks below.","products":["g-britannia-cheese-spread","g-brown-bread","g-rusk-toast"]},
  {"id":"maggi-noodle-picks","title":"Maggi: Quick Noodle Picks","creator":"FirstClub Picks","brand":"Maggi","dur":17,"views":0,"likes":0,"posterProduct":"noodles","tone":"#FFF2B7","cat":"brands","caption":"Discover Masala Instant Noodles, Maggi Masala-ae-Magic. Shop the featured picks below.","products":["noodles","g-maggi-masala-ae-magic"]},
  {"id":"cadbury-chocolate-moment","title":"Cadbury: A Chocolate Moment","creator":"FirstClub Picks","brand":"Cadbury","dur":25,"views":0,"likes":0,"posterProduct":"g-cadbury-dairy-milk-silk","tone":"#E6DCF6","cat":"brands","caption":"Discover Cadbury Dairy Milk Silk. Shop the featured picks below.","products":["g-cadbury-dairy-milk-silk"]},
  {"id":"nutella-spread-some-joy","title":"Nutella: Spread Some Joy","creator":"FirstClub Picks","brand":"Nutella","dur":18,"views":0,"likes":0,"posterProduct":"g-nutella-hazelnut-spread","tone":"#EFE1D4","cat":"brands","caption":"Discover Nutella Hazelnut Spread. Shop the featured picks below.","products":["g-nutella-hazelnut-spread"]},
  {"id":"pedigree-dog-picks","title":"Pedigree: Picks for Your Dog","creator":"FirstClub Picks","brand":"Pedigree","dur":27,"views":0,"likes":0,"posterProduct":"g-pedigree-adult-chicken-veg","tone":"#FFF0AF","cat":"brands","caption":"Discover Pedigree Adult Chicken & Veg, Pedigree Puppy Milk & Chicken, Pedigree Dentastix. Shop the featured picks below.","products":["g-pedigree-adult-chicken-veg","g-pedigree-puppy-milk-chicken","g-pedigree-dentastix"]},
  {"id":"surf-excel-laundry","title":"Surf Excel: Laundry Essentials","creator":"FirstClub Picks","brand":"Surf Excel","dur":20,"views":0,"likes":0,"posterProduct":"g-surf-excel-easy-wash","tone":"#DCEBF8","cat":"brands","caption":"Discover Surf Excel Easy Wash. Shop the featured picks below.","products":["g-surf-excel-easy-wash"]},
  {"id":"dove-body-care","title":"Dove: Everyday Body Care","creator":"FirstClub Picks","brand":"Dove","dur":24,"views":0,"likes":0,"posterProduct":"g-dove-body-wash","tone":"#E0EDF6","cat":"brands","caption":"Discover Dove Body Wash. Shop the featured picks below.","products":["g-dove-body-wash"]},
  {"id":"organic-india-tea-picks","title":"Organic India: Tea-Time Picks","creator":"FirstClub Picks","brand":"Organic India","dur":22,"views":0,"likes":0,"posterProduct":"g-organic-india-tulsi-ginger","tone":"#E7EFDC","cat":"brands","caption":"Discover Organic India Tulsi Ginger. Shop the featured picks below.","products":["g-organic-india-tulsi-ginger"]}
];

const VIDEO_CATS = [['recipes', 'Recipes'], ['reviews', 'Product Reviews'], ['inspiration', 'Food Inspiration'], ['cafe', 'Cafe Videos'], ['healthy', 'Healthy Living'], ['brands', 'Brand Stories']];

// Paid placements — always rendered with a "Sponsored" label.
const SPONSORED = ['aamras', 'yb-protein', 'twt-pb', 'mishti-doi', 'turmeric'];

const OFFER_IDS = ['strawberries', 'almonds', 'cp-juice', 'honey', 'greek-yogurt', 'dark-choc'];

const NOTIFS = [
  { id: 'n1', type: 'Price drop', icon: '📉', title: 'Price drop: Premium California Almonds', body: 'Now ₹319 (was ₹399).', go: '/product/almonds', ago: '10 min ago' },
  { id: 'n2', type: 'Campaign', icon: '🥬', title: 'Freshness Festival is live', body: 'Fresh picks at better prices.', go: '/discover/campaign/freshness-festival', ago: '1 h ago' },
  { id: 'n3', type: 'Brand', icon: '🫐', title: 'Epigamia Greek Yogurt Fest', body: 'Explore the brand and its offers.', go: '/discover/brand/epigamia', ago: '3 h ago' },
  { id: 'n4', type: 'New video', icon: '🎬', title: 'New video: 15-Second Breakfast Ideas', body: 'Quick recipes from FirstClub Kitchen.', go: '/discover/video/breakfast-ideas', ago: 'Yesterday' },
  { id: 'n5', type: 'Campaign', icon: '🎄', title: 'Christmas Treats are here', body: 'Plum cakes, cookies and festive bakes.', go: '/discover/campaign/christmas', ago: 'Yesterday' },
  { id: 'n6', type: 'Collection', icon: '☕', title: 'Cafe at Home', body: 'Everything for your morning brew.', go: '/discover/collection/cafe-at-home', ago: '2 days ago' }
];

/* ---------- HOME ---------- */
// Hero slides sit on top of the looping Christmas video that fills the green header
// (rendered locally, assets/christmas-hero.mp4: pine garland, baubles, snowfall and a lit tree).
const HOME_HERO = [
  { id: 'fresh', pill: "Today's Offer", title: ['Fresh picks.', 'Better prices.'], sub: 'Discover offers on everyday favorites.', cta: 'Explore Offers', go: '/discover/offers', art: 'assets/figma/hero-veggies-rotated.png' },
  { id: 'christmas', pill: 'Christmas Treats', title: ['Merry', 'Christmas.'], sub: 'Plum cakes, cookies & festive bakes.', cta: 'Shop Christmas', go: '/discover/campaign/christmas', art: 'assets/products/xmas-treats.webp' },
  { id: 'cafe', pill: 'FirstClub Cafe', title: ['Fresh brews.', 'Delivered fast.'], sub: 'Coffee and bakes from our cafe.', cta: 'Explore Cafe', go: '/cafe', art: 'assets/products/fig-cafe-cappuccino.webp' }
];
const HERO_VIDEO = { src: 'assets/christmas-hero.mp4', poster: 'assets/christmas-hero.jpg' };

// Home category chips (Figma: All, Cafe, Dairy, Bread, Staples, Snacks, Packaged)
const HOME_CATS = [
  { id: 'all', label: 'All', icon: 'assets/figma/cat-all.png' },
  { id: 'cafe', label: 'Cafe', icon: 'assets/figma/cat-cafe.png', match: p => p.cat === 'Cafe' || (p.tags || []).includes('coffee') },
  { id: 'dairy', label: 'Dairy', icon: 'assets/figma/cat-dairy.png', match: p => p.cat === 'Dairy & Eggs' },
  { id: 'bread', label: 'Bread', icon: 'assets/figma/cat-bread.png', match: p => p.cat === 'Bakery' },
  { id: 'staples', label: 'Staples', icon: 'assets/figma/cat-staples.png', match: p => p.cat === 'Staples' || p.cat === 'Pantry' },
  { id: 'snack', label: 'Snacks', icon: 'assets/figma/cat-snacks.png', match: p => p.cat === 'Snacks & Sweets' },
  { id: 'packaged', label: 'Packaged', icon: 'assets/figma/cat-packaged.png', match: p => p.cat === 'Packaged Food' || p.cat === 'Beverages' }
];

// [productId, card tag]. variant 'a' = cream seal card (Bestsellers), 'b' = green tag + red discount pill.
const HOME_SECTIONS = [
  { id: 'bestsellers', title: 'Bestsellers', variant: 'a', items: [['apples', 'Bestseller'], ['green-apple', 'Top Rated'], ['strawberries', 'Bestseller'], ['avocado', 'Top Rated'], ['cold-coffee', 'Bestseller']] },
  { id: 'popular', title: 'Popular Picks', variant: 'b', items: [['red-apples', 'Fresh Today'], ['noodles', 'Quick Snack'], ['wavy-chips', 'Snack Pick'], ['tomatoes', 'Fresh Today'], ['cold-coffee', 'Cafe Pick']] },
  { id: 'buy-again', title: 'Buy Again', variant: 'b', items: [['fresh-milk', 'Bought 3 days ago'], ['eggs', 'Bought last week'], ['bread', 'Bought last week'], ['aashirvaad-atta', 'Bought 2 weeks ago'], ['bananas', 'Bought last week']] },
  { id: 'recommended', title: 'Recommendation', variant: 'b', items: [['atta', 'Staples'], ['paneer', 'Meal Favorite'], ['coffee-jar', 'Cafe Pick'], ['kettle-chips', 'Snack Pick'], ['handwash', 'Home Care']] },
  { id: 'deals', title: 'Popular Deals', variant: 'b', items: [['butter-cookies', 'Snack Deal'], ['sunflower-oil', 'Kitchen Deal'], ['dog-food', 'Pet Deal'], ['tissues', 'Home Deal'], ['shampoo', 'Self Care']] }
];

// Categories tab (Figma grid). Images are crops of the Figma sprite.
const CATEGORIES = [
  { id: 'fruits-veg', name: 'Fruits & Veggies', short: 'Fruits & Veg', img: 1, match: p => p.cat === 'Fruits & Vegetables' },
  { id: 'coffee-tea', name: 'Coffee & Tea', short: 'Coffee & Tea', img: 2, match: p => (p.tags || []).some(t => t === 'coffee' || t === 'tea') },
  { id: 'dairy', name: 'Dairy & Eggs', short: 'Dairy', img: 3, match: p => p.cat === 'Dairy & Eggs' },
  { id: 'bakery', name: 'Bakery & Breads', short: 'Bakery', img: 4, match: p => p.cat === 'Bakery' },
  { id: 'staples', name: 'Atta, Rice & Dal', short: 'Staples', img: 5, match: p => p.cat === 'Staples' || p.cat === 'Pantry' },
  { id: 'snacks', name: 'Snacks & Drinks', short: 'Snacks', img: 6, match: p => p.cat === 'Snacks & Sweets' || p.cat === 'Beverages' || p.cat === 'Packaged Food' },
  { id: 'breakfast', name: 'Breakfast & Cereal', short: 'Breakfast', img: 7, match: p => p.cat === 'Breakfast & Cereals' || (p.tags || []).includes('breakfast') },
  { id: 'sweets', name: 'Sweets & Desserts', short: 'Sweets', img: 8, match: p => (p.tags || []).includes('dessert') },
  { id: 'wellness', name: 'Health & Wellness', short: 'Wellness', img: 9, match: p => (p.tags || []).some(t => t === 'healthy' || t === 'protein' || t === 'wellness') },
  { id: 'pet', name: 'Pet Care', short: 'Pet Care', img: 11, match: p => p.cat === 'Pet Care' },
  { id: 'cleaning', name: 'Cleaning Essentials', short: 'Cleaning', img: 12, match: p => (p.tags || []).includes('cleaning') },
  { id: 'kitchen', name: 'Kitchen & Cooking', short: 'Kitchen', img: 13, match: p => (p.tags || []).includes('oil') || p.cat === 'Staples' && (p.tags || []).includes('spices') },
  { id: 'pooja', name: 'Pooja Needs', short: 'Pooja', img: 14, match: p => (p.tags || []).includes('festive') && p.cat !== 'Beverages' },
  { id: 'paper', name: 'Tissues & Paper', short: 'Tissues', img: 15, match: p => (p.tags || []).includes('paper') },
  { id: 'personal', name: 'Personal Care', short: 'Personal', img: 16, match: p => p.cat === 'Personal Care' || p.id === 'handwash' }
].map(c => ({ ...c, img: `assets/figma/catgrid-${c.img}.png` }));

// Cafe tab
const CAFE_CATS = [
  { id: 'coffee', name: 'Coffee' }, { id: 'tea', name: 'Tea & Chai', img: 'assets/products/masala-chai.webp' }, { id: 'juices', name: 'Fresh Juices' }, { id: 'smoothies', name: 'Smoothies & Blends' },
  { id: 'shakes', name: 'Shakes & Frappes', img: 'assets/products/cold-coffee.webp' }, { id: 'coolers', name: 'Coolers & Buttermilk' }, { id: 'sandwiches', name: 'Sandwiches & Salads' },
  { id: 'wraps', name: 'Wraps & Frankies', img: 'assets/products/fl-burrito.webp' }, { id: 'puffs', name: 'Puffs & Savouries' }, { id: 'buns', name: 'Buns & Rolls' },
  { id: 'croissants', name: 'Croissants & Bakery' }, { id: 'desserts', name: 'Desserts & Cakes', img: 'assets/products/choc-pastry.webp' }, { id: 'cookies', name: 'Cookies & Muffins', img: 'assets/products/cookies.webp' }
].map(c => ({ ...c, img: c.img || `assets/figma/cafecat-${c.id}.png` }));
const CAFE_SECTIONS = [
  { id: 'cafe-popular', title: 'Popular Picks', items: ['cafe-classic-coffee', 'cafe-cappuccino', 'croissant', 'cafe-fruit-sandwich', 'cold-coffee'] },
  { id: 'cafe-combos', title: 'Perfect Combos', items: ['cafe-cappuccino-croissant', 'cafe-juice-sandwich', 'cafe-smoothie-bun', 'cafe-coffee-cookie', 'cafe-latte-brownie'] },
  { id: 'cafe-sweet', title: 'Something Sweet?', items: ['choc-pastry', 'cookies', 'cafe-latte-brownie', 'cafe-fruit-sandwich', 'butter-cookies'] }
];

const ADDRESSES = [
  {
    "label": "Home",
    "icon": "🏠",
    "line": "Mumbai",
    "name": "Demo Customer",
    "phone": "0000000000",
    "flat": "Demo Apartment",
    "street": "Sample Road",
    "landmark": "",
    "note": ""
  },
  {
    "label": "Work",
    "icon": "💼",
    "line": "Mumbai",
    "name": "Demo Customer",
    "phone": "0000000000",
    "flat": "Demo Apartment",
    "street": "Sample Road",
    "landmark": "",
    "note": ""
  },
  {
    "label": "Parents",
    "icon": "🏡",
    "line": "Mumbai",
    "name": "Demo Customer",
    "phone": "0000000000",
    "flat": "Demo Apartment",
    "street": "Sample Road",
    "landmark": "",
    "note": ""
  }
];
const PAYMENTS = [
  { id: 'upi', icon: '⚡', label: 'UPI', line: 'GPay, PhonePe, Paytm', title: 'Pay with UPI', detail: 'Pay instantly from any UPI app. You’ll approve the payment in your app after placing the order.', items: [['UPI ID', 'demo@example.invalid'], ['Apps', 'Google Pay, PhonePe, Paytm, BHIM'], ['Offer', 'Flat ₹25 cashback on orders above ₹299']] },
  { id: 'card', icon: '💳', label: 'Card', line: 'Credit or debit card', title: 'Credit / Debit card', detail: 'Pay with your saved card. You may be asked for the card OTP to confirm.', items: [['Saved card', 'HDFC Bank Visa •••• 4242'], ['Expires', '08/29'], ['Offer', '10% off up to ₹100 with HDFC cards']] },
  { id: 'cod', icon: '💵', label: 'Cash', line: 'Pay at your door', title: 'Pay on delivery', detail: 'Pay in cash or scan the rider’s UPI QR when your order arrives.', items: [['Accepted', 'Cash, UPI QR at doorstep'], ['Tip', 'Keep exact change handy'], ['Limit', 'Available on orders up to ₹5,000']] },
  { id: 'wallet', icon: '👛', label: 'Wallet', line: 'Balance ₹0', title: 'FirstClub Wallet', detail: 'Use your FirstClub Wallet balance and cashback for faster checkout.', items: [['Balance', '₹0'], ['Cashback', 'Earn 5% back on every Cafe order'], ['Note', 'Add money to use the wallet for this order']] }
];

const POPULAR = ['Strawberries', 'Dark chocolate', 'Cold coffee', 'Amul', 'Breakfast', 'Christmas', 'Protein bar', 'Healthy snacks'];
