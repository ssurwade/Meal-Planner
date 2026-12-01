export type Freshness = 'today' | 'soon' | 'week';

export const FRESHNESS_LABELS: Record<Freshness, string> = {
  today: 'Today',
  soon: '2–3 days',
  week: 'This week',
};

export const FRESHNESS_ORDER: Freshness[] = ['today', 'soon', 'week'];

/** How strongly the planner wants to use an item, by how soon it spoils. */
export const URGENCY: Record<Freshness, number> = { today: 3, soon: 2, week: 1 };

export interface PantryItem {
  id: number;
  name: string;
  amount: string;
  spoils: Freshness;
}

export type Aisle = 'Produce' | 'Meat and fish' | 'Dairy and eggs' | 'Pantry and cans' | 'Bakery' | 'Frozen';

export const AISLE_ORDER: Aisle[] = ['Produce', 'Meat and fish', 'Dairy and eggs', 'Pantry and cans', 'Bakery', 'Frozen'];

export interface Ingredient {
  /** Canonical shopping name, e.g. "Bell peppers". */
  name: string;
  qty: number;
  /** Empty string for counted items ("2 limes"). */
  unit: string;
  aisle: Aisle;
  /** Other names a person might type for this ingredient. */
  aliases?: string[];
}

export type Exclusion = 'pork' | 'beef' | 'fish' | 'dairy';

export const EXCLUSION_LABELS: Record<Exclusion, string> = {
  pork: 'No pork',
  beef: 'No beef',
  fish: 'No fish',
  dairy: 'No dairy',
};

export type Cuisine = 'indian' | 'mexican' | 'italian' | 'mediterranean' | 'east-asian' | 'everyday';

export const CUISINE_LABELS: Record<Cuisine, string> = {
  indian: 'Indian',
  mexican: 'Mexican',
  italian: 'Italian',
  mediterranean: 'Mediterranean',
  'east-asian': 'East Asian',
  everyday: 'Everyday',
};

export interface Recipe {
  id: string;
  name: string;
  minutes: number;
  cuisine: Cuisine;
  /** Ingredients a recipe contains that a preference can exclude. */
  contains: Exclusion[];
  ingredients: Ingredient[];
}

export interface Preferences {
  dinners: 3 | 4 | 5;
  /** null = any length. */
  maxMinutes: 30 | 40 | 60 | null;
  exclude: Exclusion[];
  /** Cuisines to favour. A preference, not a filter: going-off items still come first. */
  cuisines: Cuisine[];
}

export interface PlanSlot {
  day: string;
  recipeId: string;
  /** Recipes already swapped away from this slot, so Swap keeps offering new ones. */
  skipped: string[];
}
