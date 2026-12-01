# Use-It-Up

A working prototype of a weekly dinner planner for couples: list what's about to go off, get 3–5 dinners that use the soonest-to-spoil first, and one shopping list for only what's missing.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # planner unit tests
npm run build    # static build in dist/
```

## What works

| Route        | Screen | Behaviour |
| ------------ | ------ | --------- |
| `#/`         | Landing page | Explains the idea; every call to action opens the planner. |
| `#/app`      | 1 · Quick-add | Add going-off items (`mushrooms, 200 g`), set when each spoils, remove or clear them. Mark things that keep as **Already at home** (rice, cans, spices). Edit preferences (dinners per week, max cooking time, favourite cuisines, pork/beef/fish/dairy exclusions). |
| `#/app/plan` | 2 · Weekly plan | Plan generated from your items and preferences. Swap cycles through alternatives for one day. Recipe shows ingredients marked *in fridge / at home / to buy*. |
| `#/app/list` | 3 · Shopping list | Built from the plan: leaves out fridge items and things already at home, adds up repeats, groups by aisle. Tick items off, copy or share. |

State is saved in the browser (`localStorage`), so a reload keeps your items, plan, swaps and ticks.

## How planning works

`src/lib/planner.ts`, covered by `src/lib/planner.test.ts`:

1. Filter the catalog by cooking time and exclusions.
2. Greedily pick the highest-scoring recipe (weights in `WEIGHTS`):
   - each going-off item it uses that no other dinner uses yet: 3 × urgency (today 3, 2–3 days 2, this week 1)
   - favourite cuisine: +5 per dinner
   - each ingredient already at home: +0.6, capped at +3 per dinner
   - each thing to buy: −0.4

   A today-item (9) outweighs both preferences, so they steer between dinners without leaving food to spoil.
3. Meat and fish count as single-use: a second dinner that needs them puts them on the list. Herbs, yogurt and veg can be shared across dinners.
4. Order dinners so the most perishable ones come first and assign days (3: Mon/Wed/Fri, 4: Mon/Tue/Thu/Sat, 5: Mon–Fri).

Going-off items match ingredients loosely ("peppers" → Bell peppers, "coriander" → Cilantro). At-home items match the exact name or a more specific one ("brown basmati rice" covers Basmati rice), so the spice "pepper" never covers bell peppers.

## Prototype limits

- **Recipe catalog** (`src/lib/recipes.ts`) is ~34 placeholder dinners (13 Indian) with ingredient lists, written for testing the planner. They are not tested or sourced recipes and have no method; replace them with a licensed, sourced set before launch.
- **No backend**: no accounts, nothing shared between devices.
- **No quantity tracking**: the planner knows *whether* you have an item, not how much.

## Structure

- `src/styles/tokens.css` – design tokens from the design canvas
- `src/components/` – Button, Dialog, Segmented, FreshnessChip, Tag, Icon, MobileScreen, preference/at-home/recipe dialogs
- `src/state/AppState.tsx` – app state (reducer + `localStorage`), re-plans when items or preferences change
- `src/lib/` – types, recipe catalog, planner, item parser

## Deploy

`.github/workflows/pages.yml` publishes `dist/` to GitHub Pages on every push to `main`. Turn it on once in **Settings → Pages → Source: GitHub Actions**. On GitHub's free plan, Pages needs a public repo. Hash routing (`#/app`) means deep links work on static hosting.
