import {
  AISLE_ORDER,
  URGENCY,
  type Aisle,
  type Ingredient,
  type PantryItem,
  type PlanSlot,
  type Preferences,
  type Recipe,
} from './types';

/* ---------- Name matching ---------- */

export function normalize(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith('es') && !w.endsWith('ees') ? w.slice(0, -2) : w))
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w))
    .join(' ');
}

function containsPhrase(haystack: string, needle: string): boolean {
  return needle.length > 0 && ` ${haystack} `.includes(` ${needle} `);
}

/**
 * Does a typed item ("peppers", "baby spinach", "chicken") satisfy an ingredient?
 * Matches the canonical name or an alias, either way round as a whole-word phrase.
 */
export function itemMatches(itemName: string, ing: Ingredient): boolean {
  const item = normalize(itemName);
  if (!item) return false;
  return [ing.name, ...(ing.aliases ?? [])].some((n) => {
    const cand = normalize(n);
    return item === cand || containsPhrase(item, cand) || containsPhrase(cand, item);
  });
}

/**
 * Is this ingredient on the "already at home" list?
 * Matches the exact name, or an at-home entry that's *more* specific than the ingredient
 * ("brown basmati rice" covers Basmati rice). Never the other way round, so the
 * spice "pepper" doesn't cover Bell peppers.
 */
export function isStaple(ing: Ingredient, staples: string[]): boolean {
  const names = [ing.name, ...(ing.aliases ?? [])].map(normalize);
  return staples.some((s) => {
    const have = normalize(s);
    return names.some((n) => n === have || containsPhrase(have, n));
  });
}

export function itemsUsedBy(recipe: Recipe, items: PantryItem[]): PantryItem[] {
  return items.filter((it) => recipe.ingredients.some((ing) => itemMatches(it.name, ing)));
}

/* ---------- Planning ---------- */

export const DAYS_FOR: Record<Preferences['dinners'], string[]> = {
  3: ['Mon', 'Wed', 'Fri'],
  4: ['Mon', 'Tue', 'Thu', 'Sat'],
  5: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
};

export function allowedRecipes(catalog: Recipe[], prefs: Preferences): Recipe[] {
  return catalog.filter(
    (r) =>
      (prefs.maxMinutes === null || r.minutes <= prefs.maxMinutes) &&
      !r.contains.some((c) => prefs.exclude.includes(c)),
  );
}

/**
 * Meat and fish usually go into one dinner. Herbs, yogurt, veg and so on can be
 * split across meals, which is the point: half a bunch of cilantro gets used.
 */
export function isSingleUse(ing: Ingredient): boolean {
  return ing.aisle === 'Meat and fish';
}

/**
 * Planner weights. Going-off items dominate: using a "today" item (3 × 3 = 9) beats
 * both a favourite cuisine (5) and the most an at-home bonus can add (3), so
 * preferences steer the choice between dinners without leaving food to spoil.
 */
export const WEIGHTS = {
  /** × urgency, for each going-off item the plan doesn't use yet. */
  goingOff: 3,
  /** × urgency, for sharing a splittable item another dinner already uses. */
  shared: 0.25,
  /** Per ingredient you'd have to buy. */
  toBuy: 0.4,
  /** Per ingredient already at home... */
  atHome: 0.6,
  /** ...up to this much per dinner, so spice-heavy dishes don't win on spices alone. */
  atHomeCap: 3,
  /** Once per dinner in a favourite cuisine. */
  cuisine: 5,
};

/**
 * Score a recipe given what the rest of the plan already uses and the person's preferences.
 */
export function score(
  recipe: Recipe,
  items: PantryItem[],
  covered: Set<number>,
  staples: string[],
  prefs: Pick<Preferences, 'cuisines'>,
): number {
  let s = 0;
  let toBuy = 0;
  let atHome = 0;
  for (const ing of recipe.ingredients) {
    const matched = items.filter((it) => itemMatches(it.name, ing));
    if (matched.length === 0) {
      if (isStaple(ing, staples)) atHome += 1;
      else toBuy += 1;
      continue;
    }
    const fresh = matched.filter((it) => !covered.has(it.id));
    if (fresh.length > 0) {
      fresh.forEach((it) => (s += URGENCY[it.spoils] * WEIGHTS.goingOff));
    } else if (isSingleUse(ing)) {
      toBuy += 1; // already eaten by another dinner: buy more
    } else {
      matched.forEach((it) => (s += URGENCY[it.spoils] * WEIGHTS.shared));
    }
  }
  s += Math.min(atHome * WEIGHTS.atHome, WEIGHTS.atHomeCap);
  if (prefs.cuisines.includes(recipe.cuisine)) s += WEIGHTS.cuisine;
  return s - toBuy * WEIGHTS.toBuy;
}

/** Sort key for cooking order: dinners using today-items come before week-items. */
function urgencyOf(recipe: Recipe, items: PantryItem[]): number {
  const used = itemsUsedBy(recipe, items);
  return used.reduce((sum, it) => sum + URGENCY[it.spoils] ** 2, 0);
}

function coveredBy(recipeIds: string[], catalog: Map<string, Recipe>, items: PantryItem[]): Set<number> {
  const set = new Set<number>();
  for (const id of recipeIds) {
    const r = catalog.get(id);
    if (r) itemsUsedBy(r, items).forEach((it) => set.add(it.id));
  }
  return set;
}

export interface PlanInput {
  items: PantryItem[];
  prefs: Preferences;
  staples: string[];
  catalog: Recipe[];
}

/** Greedy plan: repeatedly pick the recipe that uses the most urgent uncovered items. */
export function generatePlan({ items, prefs, staples, catalog }: PlanInput): PlanSlot[] {
  const pool = allowedRecipes(catalog, prefs);
  const chosen: Recipe[] = [];
  const covered = new Set<number>();

  while (chosen.length < prefs.dinners) {
    const ranked = pool
      .filter((r) => !chosen.includes(r))
      .map((r) => ({ r, s: score(r, items, covered, staples, prefs) }))
      .sort((a, b) => b.s - a.s || a.r.minutes - b.r.minutes);
    if (ranked.length === 0) break;
    const pick = ranked[0].r;
    chosen.push(pick);
    itemsUsedBy(pick, items).forEach((it) => covered.add(it.id));
  }

  // Cook the most perishable dinners first.
  chosen.sort((a, b) => urgencyOf(b, items) - urgencyOf(a, items));
  const days = DAYS_FOR[prefs.dinners];
  return chosen.map((r, idx) => ({ day: days[idx], recipeId: r.id, skipped: [] }));
}

/** Replace one slot with the best recipe not already in the plan or swapped away. */
export function swapSlot(plan: PlanSlot[], index: number, input: PlanInput): PlanSlot[] {
  const { items, prefs, staples, catalog } = input;
  const byId = new Map(catalog.map((r) => [r.id, r]));
  const slot = plan[index];
  const others = plan.filter((_, i) => i !== index).map((s) => s.recipeId);
  const covered = coveredBy(others, byId, items);

  let skipped = [...slot.skipped, slot.recipeId];
  const pool = allowedRecipes(catalog, prefs).filter((r) => !others.includes(r.id));
  let candidates = pool.filter((r) => !skipped.includes(r.id));
  if (candidates.length === 0) {
    // Cycled through everything: start again, but still move off the current recipe.
    skipped = [slot.recipeId];
    candidates = pool.filter((r) => r.id !== slot.recipeId);
  }
  if (candidates.length === 0) return plan;

  const best = candidates
    .map((r) => ({ r, s: score(r, items, covered, staples, prefs) }))
    .sort((a, b) => b.s - a.s || a.r.minutes - b.r.minutes)[0].r;

  return plan.map((s, i) => (i === index ? { ...s, recipeId: best.id, skipped } : s));
}

/* ---------- Shopping list ---------- */

export interface ShoppingLine {
  key: string;
  name: string;
  qty: string;
  forDays: string[];
  aisle: Aisle;
}

export interface ShoppingAisle {
  name: Aisle;
  items: ShoppingLine[];
}

const FRACTIONS: Record<string, string> = { '0.25': '¼', '0.5': '½', '0.75': '¾' };
const COUNT_UNITS = ['can', 'bag', 'head', 'bunch', 'ball', 'loaf', 'jar', 'bottle', 'thumb'];

export function formatQty(qty: number, unit: string): string {
  const whole = Math.floor(qty);
  const frac = FRACTIONS[String(+(qty - whole).toFixed(2))];
  const n = Number.isInteger(qty) ? String(qty) : frac ? `${whole || ''}${frac}` : qty.toFixed(1);
  if (!unit) return n;
  if (!COUNT_UNITS.includes(unit) || qty <= 1) return `${n} ${unit}`;
  const plural = unit === 'loaf' ? 'loaves' : unit.endsWith('ch') ? `${unit}es` : `${unit}s`;
  return `${n} ${plural}`;
}

/** Everything the plan needs that isn't in the fridge list or the pantry staples, grouped by aisle. */
export function buildShoppingList(
  plan: PlanSlot[],
  { items, staples, catalog }: Pick<PlanInput, 'items' | 'staples' | 'catalog'>,
): ShoppingAisle[] {
  const byId = new Map(catalog.map((r) => [r.id, r]));
  const lines = new Map<string, { name: string; unit: string; qty: number; aisle: Aisle; days: string[] }>();

  const eaten = new Set<number>(); // single-use fridge items already assigned to a dinner

  for (const slot of plan) {
    const recipe = byId.get(slot.recipeId);
    if (!recipe) continue;
    for (const ing of recipe.ingredients) {
      if (isStaple(ing, staples)) continue;
      const matched = items.filter((it) => itemMatches(it.name, ing));
      if (matched.length > 0) {
        if (!isSingleUse(ing)) continue;
        const available = matched.find((it) => !eaten.has(it.id));
        if (available) {
          eaten.add(available.id);
          continue;
        }
      }
      const key = `${ing.name}|${ing.unit}`;
      const line = lines.get(key);
      if (line) {
        line.qty += ing.qty;
        if (!line.days.includes(slot.day)) line.days.push(slot.day);
      } else {
        lines.set(key, { name: ing.name, unit: ing.unit, qty: ing.qty, aisle: ing.aisle, days: [slot.day] });
      }
    }
  }

  return AISLE_ORDER.map((aisle) => ({
    name: aisle,
    items: [...lines.entries()]
      .filter(([, l]) => l.aisle === aisle)
      .map(([key, l]) => ({ key, name: l.name, qty: formatQty(l.qty, l.unit), forDays: l.days, aisle }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((a) => a.items.length > 0);
}

export function countLines(list: ShoppingAisle[]): number {
  return list.reduce((n, a) => n + a.items.length, 0);
}
