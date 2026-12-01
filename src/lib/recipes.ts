import type { Aisle, Ingredient, Recipe } from './types';

/**
 * Prototype recipe catalog: dinner names, times and ingredient lists only.
 * These are placeholder data for testing the planner, not tested recipes —
 * replace with a licensed, sourced recipe set before launch.
 */

const P: Aisle = 'Produce';
const M: Aisle = 'Meat and fish';
const D: Aisle = 'Dairy and eggs';
const C: Aisle = 'Pantry and cans';
const B: Aisle = 'Bakery';
const F: Aisle = 'Frozen';

function i(name: string, qty: number, unit: string, aisle: Aisle, aliases?: string[]): Ingredient {
  return { name, qty, unit, aisle, aliases };
}

// Shared ingredient definitions so the same item aggregates across meals.
const chickenThighs = (q = 500) => i('Chicken thighs', q, 'g', M, ['chicken']);
const spinach = (q = 1) => i('Spinach', q, 'bag', P, ['baby spinach']);
const cilantro = (q = 0.5) => i('Cilantro', q, 'bunch', P, ['coriander', 'dhania']);
const yogurt = (q = 150) => i('Greek yogurt', q, 'g', D, ['yogurt', 'yoghurt', 'greek yoghurt']);
const peppers = (q = 2) => i('Bell peppers', q, '', P, ['capsicum', 'red pepper']);
const garlic = (q = 1) => i('Garlic', q, 'head', P);
const onion = (q = 1) => i('Onion', q, '', P, ['onions', 'yellow onion', 'brown onion']);
const redOnion = (q = 1) => i('Red onion', q, '', P);
const limes = (q = 2) => i('Limes', q, '', P, ['lime']);
const lemon = (q = 1) => i('Lemon', q, '', P, ['lemons']);
const rice = (q = 300) => i('Basmati rice', q, 'g', C, ['rice']);
const tortillas = (q = 8) => i('Flour tortillas', q, '', B, ['tortillas', 'wraps']);
const feta = (q = 200) => i('Feta', q, 'g', D);
const eggs = (q = 6) => i('Eggs', q, '', D, ['egg']);
const chickpeas = (q = 1) => i('Chickpeas', q, 'can', C);
const tomatoesCan = (q = 1) => i('Chopped tomatoes', q, 'can', C, ['canned tomatoes', 'tinned tomatoes']);
const cherryTomatoes = (q = 250) => i('Cherry tomatoes', q, 'g', P, ['tomatoes', 'tomato']);
const mushrooms = (q = 300) => i('Mushrooms', q, 'g', P, ['mushroom', 'chestnut mushrooms']);
const parmesan = (q = 40) => i('Parmesan', q, 'g', D);
const cream = (q = 150) => i('Double cream', q, 'ml', D, ['cream', 'heavy cream']);
const broccoli = (q = 1) => i('Broccoli', q, 'head', P, ['tenderstem broccoli']);
const zucchini = (q = 2) => i('Zucchini', q, '', P, ['courgette', 'courgettes', 'zucchinis']);
const carrots = (q = 3) => i('Carrots', q, '', P, ['carrot']);
const kale = (q = 1) => i('Kale', q, 'bag', P);
const stock = (q = 1) => i('Stock cubes', q, '', C, ['stock', 'stock cube']);
const soy = (q = 1) => i('Soy sauce', q, 'bottle', C);
const ginger = (q = 1) => i('Fresh ginger', q, 'thumb', P, ['ginger']);
const springOnions = (q = 1) => i('Spring onions', q, 'bunch', P, ['scallions', 'green onions']);
// Indian pantry and produce
const paneer = (q = 225) => i('Paneer', q, 'g', D);
const garamMasala = (q = 1) => i('Garam masala', q, 'jar', C);
const turmeric = (q = 1) => i('Turmeric', q, 'jar', C, ['haldi']);
const chilliPowder = (q = 1) => i('Chilli powder', q, 'jar', C, ['red chilli powder', 'mirchi']);
const greenChillies = (q = 2) => i('Green chillies', q, '', P, ['green chilli', 'hari mirch']);
const frozenPeas = (q = 200) => i('Frozen peas', q, 'g', F, ['peas', 'matar']);
const potatoes = (q = 500) => i('Potatoes', q, 'g', P, ['potato', 'aloo']);

export const recipes: Recipe[] = [
  {
    id: 'chicken-garlic-spinach-rice',
    cuisine: 'everyday',
    name: 'Chicken thighs with garlicky spinach and rice',
    minutes: 35,
    contains: [],
    ingredients: [chickenThighs(), spinach(), garlic(), rice(150)],
  },
  {
    id: 'chicken-spinach-orzo',
    cuisine: 'italian',
    name: 'Spinach and chicken orzo',
    minutes: 30,
    contains: ['dairy'],
    ingredients: [chickenThighs(), spinach(), i('Orzo', 250, 'g', C), garlic(), parmesan(), lemon()],
  },
  {
    id: 'chicken-fajitas',
    cuisine: 'mexican',
    name: 'Chicken fajitas with cilantro yogurt',
    minutes: 30,
    contains: ['dairy'],
    ingredients: [chickenThighs(), peppers(), redOnion(), cilantro(), yogurt(), limes(), tortillas()],
  },
  {
    id: 'chicken-tacos-slaw',
    cuisine: 'mexican',
    name: 'Chicken tacos with pepper slaw',
    minutes: 25,
    contains: [],
    ingredients: [chickenThighs(), peppers(), i('White cabbage', 0.5, '', P, ['cabbage']), cilantro(), limes(), tortillas()],
  },
  {
    id: 'chickpea-spinach-curry',
    cuisine: 'indian',
    name: 'Chickpea and spinach curry',
    minutes: 35,
    contains: ['dairy'],
    ingredients: [spinach(), chickpeas(), tomatoesCan(), onion(), garlic(), yogurt(100), cilantro(), rice(150)],
  },
  {
    id: 'spinach-chickpea-flatbreads',
    cuisine: 'mediterranean',
    name: 'Spinach and chickpea flatbreads',
    minutes: 25,
    contains: ['dairy'],
    ingredients: [spinach(), chickpeas(), yogurt(100), i('Flatbreads', 4, '', B, ['naan', 'pitta'])],
  },
  {
    id: 'feta-stuffed-peppers',
    cuisine: 'mediterranean',
    name: 'Feta-stuffed peppers',
    minutes: 40,
    contains: ['dairy'],
    ingredients: [peppers(4), feta(), i('Couscous', 150, 'g', C), cherryTomatoes()],
  },
  {
    id: 'pepper-feta-frittata',
    cuisine: 'italian',
    name: 'Pepper and feta frittata',
    minutes: 30,
    contains: ['dairy'],
    ingredients: [peppers(), eggs(), feta(100), onion()],
  },
  {
    id: 'shakshuka',
    cuisine: 'mediterranean',
    name: 'Shakshuka with feta and cilantro',
    minutes: 30,
    contains: ['dairy'],
    ingredients: [eggs(), tomatoesCan(2), peppers(), onion(), cilantro(), feta(100), i('Crusty bread', 1, 'loaf', B, ['bread'])],
  },
  {
    id: 'mushroom-stroganoff',
    cuisine: 'everyday',
    name: 'Mushroom stroganoff',
    minutes: 25,
    contains: ['dairy'],
    ingredients: [mushrooms(400), onion(), garlic(), yogurt(), i('Paprika', 1, 'jar', C), rice(150)],
  },
  {
    id: 'creamy-mushroom-pasta',
    cuisine: 'italian',
    name: 'Creamy mushroom and spinach pasta',
    minutes: 20,
    contains: ['dairy'],
    ingredients: [mushrooms(), spinach(), garlic(), cream(), parmesan(), i('Spaghetti', 300, 'g', C, ['pasta'])],
  },
  {
    id: 'salmon-lemon-yogurt',
    cuisine: 'everyday',
    name: 'Salmon with lemon yogurt and broccoli',
    minutes: 25,
    contains: ['fish', 'dairy'],
    ingredients: [i('Salmon fillets', 2, '', M, ['salmon']), yogurt(), lemon(), broccoli(), i('New potatoes', 500, 'g', P, ['potatoes'])],
  },
  {
    id: 'beef-broccoli',
    cuisine: 'east-asian',
    name: 'Beef and broccoli stir-fry',
    minutes: 25,
    contains: ['beef'],
    ingredients: [i('Beef strips', 400, 'g', M, ['beef', 'steak']), broccoli(), garlic(), ginger(), soy(), rice(150)],
  },
  {
    id: 'beef-chili',
    cuisine: 'mexican',
    name: 'Beef and pepper chili',
    minutes: 50,
    contains: ['beef'],
    ingredients: [i('Beef mince', 500, 'g', M, ['ground beef', 'mince']), peppers(), onion(), tomatoesCan(2), i('Kidney beans', 1, 'can', C), cilantro(), rice(150)],
  },
  {
    id: 'pork-fried-rice',
    cuisine: 'east-asian',
    name: 'Pork and broccoli fried rice',
    minutes: 20,
    contains: ['pork'],
    ingredients: [i('Pork mince', 400, 'g', M, ['pork', 'ground pork']), broccoli(), eggs(2), rice(200), soy(), springOnions()],
  },
  {
    id: 'courgette-pea-risotto',
    cuisine: 'italian',
    name: 'Zucchini and pea risotto',
    minutes: 40,
    contains: ['dairy'],
    ingredients: [zucchini(), i('Frozen peas', 200, 'g', F, ['peas']), i('Risotto rice', 250, 'g', C), stock(), parmesan(), lemon()],
  },
  {
    id: 'kale-bean-soup',
    cuisine: 'everyday',
    name: 'Kale and white bean soup',
    minutes: 35,
    contains: [],
    ingredients: [kale(), i('Cannellini beans', 2, 'can', C, ['white beans']), carrots(2), onion(), garlic(), stock(), i('Crusty bread', 1, 'loaf', B, ['bread'])],
  },
  {
    id: 'halloumi-traybake',
    cuisine: 'mediterranean',
    name: 'Halloumi and summer veg traybake',
    minutes: 35,
    contains: ['dairy'],
    ingredients: [zucchini(), peppers(), redOnion(), cherryTomatoes(), i('Halloumi', 250, 'g', D)],
  },
  {
    id: 'carrot-lentil-soup',
    cuisine: 'everyday',
    name: 'Carrot and red lentil soup',
    minutes: 35,
    contains: ['dairy'],
    ingredients: [carrots(6), i('Red lentils', 150, 'g', C, ['lentils']), onion(), stock(), yogurt(100), cilantro()],
  },
  {
    id: 'gnocchi-bake',
    cuisine: 'italian',
    name: 'Tomato, spinach and mozzarella gnocchi bake',
    minutes: 30,
    contains: ['dairy'],
    ingredients: [i('Gnocchi', 500, 'g', C), cherryTomatoes(), spinach(), i('Mozzarella', 1, 'ball', D), garlic()],
  },
  {
    id: 'egg-fried-rice-veg',
    cuisine: 'east-asian',
    name: 'Veggie egg fried rice',
    minutes: 20,
    contains: [],
    ingredients: [eggs(3), rice(200), carrots(2), i('Frozen peas', 150, 'g', F, ['peas']), springOnions(), soy()],
  },
  // ---- Everyday Indian dinners ----
  {
    id: 'palak-paneer',
    cuisine: 'indian',
    name: 'Palak paneer',
    minutes: 35,
    contains: ['dairy'],
    ingredients: [spinach(2), paneer(), onion(), tomatoesCan(), garlic(), ginger(), greenChillies(), garamMasala(), cream(50), i('Flatbreads', 4, '', B, ['naan', 'roti', 'chapati'])],
  },
  {
    id: 'chana-masala',
    cuisine: 'indian',
    name: 'Chana masala with rice',
    minutes: 35,
    contains: [],
    ingredients: [chickpeas(2), onion(2), tomatoesCan(), garlic(), ginger(), greenChillies(), garamMasala(), turmeric(), cilantro(), rice(150)],
  },
  {
    id: 'dal-tadka',
    cuisine: 'indian',
    name: 'Dal tadka with jeera rice',
    minutes: 40,
    contains: [],
    ingredients: [i('Toor dal', 200, 'g', C, ['dal', 'yellow lentils', 'arhar dal']), onion(), cherryTomatoes(200), garlic(), greenChillies(), turmeric(), chilliPowder(), cilantro(), rice(150)],
  },
  {
    id: 'aloo-gobi',
    cuisine: 'indian',
    name: 'Aloo gobi with roti',
    minutes: 35,
    contains: [],
    ingredients: [potatoes(), i('Cauliflower', 1, '', P, ['gobi']), onion(), cherryTomatoes(200), ginger(), turmeric(), garamMasala(), cilantro(), i('Flatbreads', 4, '', B, ['naan', 'roti', 'chapati'])],
  },
  {
    id: 'chicken-curry',
    cuisine: 'indian',
    name: 'Home-style chicken curry',
    minutes: 40,
    contains: ['dairy'],
    ingredients: [chickenThighs(), onion(2), tomatoesCan(), yogurt(100), garlic(), ginger(), garamMasala(), turmeric(), chilliPowder(), cilantro(), rice(150)],
  },
  {
    id: 'egg-curry',
    cuisine: 'indian',
    name: 'Egg curry with rice',
    minutes: 30,
    contains: [],
    ingredients: [eggs(), onion(), tomatoesCan(), garlic(), ginger(), turmeric(), garamMasala(), cilantro(), rice(150)],
  },
  {
    id: 'rajma-chawal',
    cuisine: 'indian',
    name: 'Rajma chawal',
    minutes: 40,
    contains: [],
    ingredients: [i('Kidney beans', 2, 'can', C, ['rajma']), onion(), tomatoesCan(), garlic(), ginger(), garamMasala(), cilantro(), rice(150)],
  },
  {
    id: 'matar-paneer',
    cuisine: 'indian',
    name: 'Matar paneer',
    minutes: 30,
    contains: ['dairy'],
    ingredients: [paneer(), frozenPeas(), onion(), tomatoesCan(), ginger(), garlic(), garamMasala(), turmeric(), i('Flatbreads', 4, '', B, ['naan', 'roti', 'chapati'])],
  },
  {
    id: 'veg-pulao-raita',
    cuisine: 'indian',
    name: 'Vegetable pulao with raita',
    minutes: 30,
    contains: ['dairy'],
    ingredients: [rice(250), carrots(2), frozenPeas(150), onion(), peppers(1), yogurt(200), garamMasala(), cilantro()],
  },
  {
    id: 'bhindi-masala',
    cuisine: 'indian',
    name: 'Bhindi masala with dal',
    minutes: 35,
    contains: [],
    ingredients: [i('Okra', 400, 'g', P, ['bhindi', 'ladies fingers']), onion(), cherryTomatoes(200), turmeric(), chilliPowder(), i('Red lentils', 150, 'g', C, ['masoor dal', 'lentils']), cilantro()],
  },
  {
    id: 'keema-matar',
    cuisine: 'indian',
    name: 'Keema matar',
    minutes: 35,
    contains: [],
    ingredients: [i('Lamb mince', 500, 'g', M, ['mutton mince', 'keema']), frozenPeas(), onion(), tomatoesCan(), garlic(), ginger(), garamMasala(), cilantro(), i('Flatbreads', 4, '', B, ['naan', 'roti', 'chapati'])],
  },
  {
    id: 'fish-curry',
    cuisine: 'indian',
    name: 'Coconut fish curry',
    minutes: 30,
    contains: ['fish'],
    ingredients: [i('White fish fillets', 400, 'g', M, ['fish', 'cod', 'basa']), i('Coconut milk', 1, 'can', C), onion(), cherryTomatoes(200), garlic(), ginger(), turmeric(), greenChillies(), cilantro(), rice(150)],
  },
  {
    id: 'mushroom-masala',
    cuisine: 'indian',
    name: 'Mushroom and pepper masala',
    minutes: 25,
    contains: [],
    ingredients: [mushrooms(400), peppers(), onion(), tomatoesCan(), garlic(), ginger(), garamMasala(), cilantro(), i('Flatbreads', 4, '', B, ['naan', 'roti', 'chapati'])],
  },
];

export const recipesById = new Map(recipes.map((r) => [r.id, r]));
