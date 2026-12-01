import { describe, expect, it } from 'vitest';
import {
  buildShoppingList,
  countLines,
  formatQty,
  generatePlan,
  isStaple,
  itemMatches,
  score,
  swapSlot,
  WEIGHTS,
  type PlanInput,
} from './planner';
import { recipes, recipesById } from './recipes';
import type { PantryItem, Preferences } from './types';

const items: PantryItem[] = [
  { id: 1, name: 'Spinach', amount: '1 bag', spoils: 'today' },
  { id: 2, name: 'Chicken thighs', amount: '500 g', spoils: 'today' },
  { id: 3, name: 'Cilantro', amount: '½ bunch', spoils: 'soon' },
  { id: 4, name: 'Greek yogurt', amount: '½ tub', spoils: 'soon' },
  { id: 5, name: 'Bell peppers', amount: '2', spoils: 'week' },
];
const prefs: Preferences = { dinners: 4, maxMinutes: 40, exclude: ['pork'], cuisines: [] };
const input: PlanInput = { items, prefs, staples: ['salt', 'pepper', 'oil', 'cumin'], catalog: recipes };

const ing = (name: string, aliases?: string[]) => ({ name, qty: 1, unit: '', aisle: 'Produce' as const, aliases });

describe('itemMatches', () => {
  it('matches plurals, aliases and partial phrases', () => {
    expect(itemMatches('peppers', ing('Bell peppers', ['peppers']))).toBe(true);
    expect(itemMatches('Bell pepper', ing('Bell peppers'))).toBe(true);
    expect(itemMatches('baby spinach', ing('Spinach'))).toBe(true);
    expect(itemMatches('coriander', ing('Cilantro', ['coriander']))).toBe(true);
    expect(itemMatches('tomatoes', ing('Cherry tomatoes', ['tomatoes']))).toBe(true);
  });
  it('does not match unrelated words', () => {
    expect(itemMatches('pea', ing('Spinach'))).toBe(false);
    expect(itemMatches('', ing('Spinach'))).toBe(false);
  });
});

describe('generatePlan', () => {
  const plan = generatePlan(input);

  it('plans the requested number of dinners on the right days', () => {
    expect(plan.map((s) => s.day)).toEqual(['Mon', 'Tue', 'Thu', 'Sat']);
    expect(new Set(plan.map((s) => s.recipeId)).size).toBe(4);
  });

  it('respects time limit and exclusions', () => {
    for (const s of plan) {
      const r = recipesById.get(s.recipeId)!;
      expect(r.minutes).toBeLessThanOrEqual(40);
      expect(r.contains).not.toContain('pork');
    }
  });

  it('uses every going-off item', () => {
    const used = new Set<number>();
    for (const s of plan) {
      const r = recipesById.get(s.recipeId)!;
      items.forEach((it) => r.ingredients.some((g) => itemMatches(it.name, g)) && used.add(it.id));
    }
    expect(used.size).toBe(items.length);
  });

  it('cooks a today-item dinner first', () => {
    const first = recipesById.get(plan[0].recipeId)!;
    expect(first.ingredients.some((g) => itemMatches('Spinach', g) || itemMatches('Chicken thighs', g))).toBe(true);
  });

  it('honours dairy exclusion', () => {
    const p = generatePlan({ ...input, prefs: { ...prefs, exclude: ['dairy'] } });
    p.forEach((s) => expect(recipesById.get(s.recipeId)!.contains).not.toContain('dairy'));
  });
});

describe('preferences', () => {
  it('favours a chosen cuisine while still using every going-off item', () => {
    const plan = generatePlan({ ...input, prefs: { ...prefs, cuisines: ['indian'] } });
    const picked = plan.map((s) => recipesById.get(s.recipeId)!);
    expect(picked.filter((r) => r.cuisine === 'indian').length).toBeGreaterThanOrEqual(3);
    const used = new Set(items.filter((it) => picked.some((r) => r.ingredients.some((g) => itemMatches(it.name, g)))).map((i) => i.id));
    expect(used.size).toBe(items.length);
  });

  it('does not let a cuisine preference outweigh a today item', () => {
    // Only Mexican is favoured, but nothing Mexican uses the spinach that spoils today.
    const only = [{ id: 1, name: 'Spinach', amount: '', spoils: 'today' as const }];
    const plan = generatePlan({ ...input, items: only, prefs: { ...prefs, dinners: 3, cuisines: ['mexican'] } });
    const first = recipesById.get(plan[0].recipeId)!;
    expect(first.ingredients.some((g) => itemMatches('Spinach', g))).toBe(true);
  });

  it('prefers dinners that use what is already at home', () => {
    const r = recipesById.get('chana-masala')!;
    const none = score(r, [], new Set(), [], { cuisines: [] });
    const some = score(r, [], new Set(), ['chickpeas', 'basmati rice', 'garam masala', 'turmeric'], { cuisines: [] });
    expect(some).toBeGreaterThan(none);
  });

  it('caps the at-home bonus', () => {
    const r = recipesById.get('chana-masala')!;
    const all = r.ingredients.map((g) => g.name);
    const capped = score(r, [], new Set(), all, { cuisines: [] });
    expect(capped).toBeCloseTo(WEIGHTS.atHomeCap);
  });
});

describe('swapSlot', () => {
  it('replaces one dinner with a new recipe and keeps the others', () => {
    const plan = generatePlan(input);
    const next = swapSlot(plan, 1, input);
    expect(next[1].recipeId).not.toBe(plan[1].recipeId);
    expect(next.filter((_, i) => i !== 1)).toEqual(plan.filter((_, i) => i !== 1));
    expect(new Set(next.map((s) => s.recipeId)).size).toBe(next.length);
  });

  it('keeps offering different recipes on repeated swaps', () => {
    let plan = generatePlan(input);
    const seen = new Set([plan[0].recipeId]);
    for (let n = 0; n < 4; n++) {
      plan = swapSlot(plan, 0, input);
      seen.add(plan[0].recipeId);
    }
    expect(seen.size).toBe(5);
  });
});

describe('buildShoppingList', () => {
  it('leaves out fridge items and staples, and aggregates repeats', () => {
    const plan = generatePlan(input);
    const list = buildShoppingList(plan, input);
    const names = list.flatMap((a) => a.items.map((i) => i.name));
    expect(names).not.toContain('Spinach');
    expect(names).not.toContain('Cilantro');
    expect(names).not.toContain('Greek yogurt');
    expect(new Set(names).size).toBe(names.length);
    expect(countLines(list)).toBe(names.length);
  });
});

describe('single-use items', () => {
  it('buys more meat when a second dinner needs it', () => {
    const plan = [
      { day: 'Mon', recipeId: 'chicken-fajitas', skipped: [] },
      { day: 'Tue', recipeId: 'chicken-garlic-spinach-rice', skipped: [] },
    ];
    const list = buildShoppingList(plan, input);
    const chicken = list.flatMap((a) => a.items).find((i) => i.name === 'Chicken thighs');
    expect(chicken?.forDays).toEqual(['Tue']);
  });

  it('treats staples as exact names only', () => {
    const plan = [{ day: 'Mon', recipeId: 'feta-stuffed-peppers', skipped: [] }];
    const list = buildShoppingList(plan, { ...input, items: [] });
    expect(list.flatMap((a) => a.items).map((i) => i.name)).toContain('Bell peppers');
  });
});

describe('isStaple', () => {
  const rice = { name: 'Basmati rice', qty: 1, unit: '', aisle: 'Pantry and cans' as const, aliases: ['rice'] };
  const peppers = { name: 'Bell peppers', qty: 1, unit: '', aisle: 'Produce' as const, aliases: ['capsicum'] };
  it('matches exact names, aliases and more specific at-home entries', () => {
    expect(isStaple(rice, ['rice'])).toBe(true);
    expect(isStaple(rice, ['brown basmati rice'])).toBe(true);
    expect(isStaple(rice, ['Basmati Rice'])).toBe(true);
  });
  it('does not let a broader word cover a specific ingredient', () => {
    expect(isStaple(peppers, ['pepper'])).toBe(false);
    expect(isStaple(rice, ['basmati'])).toBe(false);
  });
});

describe('formatQty', () => {
  it('formats fractions and plural units', () => {
    expect(formatQty(0.5, 'bunch')).toBe('½ bunch');
    expect(formatQty(1.5, 'bunch')).toBe('1½ bunches');
    expect(formatQty(2, 'can')).toBe('2 cans');
    expect(formatQty(300, 'g')).toBe('300 g');
    expect(formatQty(3, '')).toBe('3');
  });
});
