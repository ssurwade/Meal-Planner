import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '../components/Button';
import { FreshnessChip } from '../components/FreshnessChip';
import { Icon } from '../components/Icon';
import { MobileScreen, screenText } from '../components/MobileScreen';
import { RecipeDialog } from '../components/RecipeDialog';
import { Tag } from '../components/Tag';
import { countLines, itemsUsedBy } from '../lib/planner';
import { recipesById } from '../lib/recipes';
import { CUISINE_LABELS } from '../lib/types';
import { useAppState } from '../state/AppState';
import styles from './Plan.module.css';

export function Plan() {
  const { state, dispatch, plan, shopping } = useAppState();
  const { items } = state;
  const [openRecipe, setOpenRecipe] = useState<string | null>(null);

  const meals = plan.map((slot) => {
    const recipe = recipesById.get(slot.recipeId)!;
    return { slot, recipe, uses: itemsUsedBy(recipe, items) };
  });
  const usedIds = new Set(meals.flatMap((m) => m.uses.map((u) => u.id)));
  const unused = items.filter((it) => !usedIds.has(it.id));
  const toBuy = countLines(shopping);

  return (
    <MobileScreen
      back={{ to: '/app', label: 'Edit items' }}
      header={
        <>
          <h1 className={screenText.title}>Your dinners this week</h1>
          {items.length > 0 && (
            <div className={styles.summary}>
              <Tag tone="positive">
                Uses {usedIds.size} of {items.length} going-off items
              </Tag>
              <Tag tone="neutral">
                <span className={styles.strong}>{toBuy} to buy</span>
              </Tag>
            </div>
          )}
        </>
      }
      footer={
        <ButtonLink to="/app/list" block>
          See shopping list ({toBuy})
          <Icon name="arrowRight" />
        </ButtonLink>
      }
    >
      {items.length === 0 && (
        <p className={styles.notice}>
          Add what's going off first, then we'll plan around it. <Link to="/app">Add items</Link>
        </p>
      )}
      {items.length > 0 && meals.length === 0 && (
        <p className={styles.notice}>No dinners match your preferences. Try a longer cooking time or fewer exclusions.</p>
      )}
      {unused.length > 0 && meals.length > 0 && (
        <p className={styles.notice}>
          No dinner uses {unused.map((u) => u.name).join(', ')} yet. Try swapping a meal.
        </p>
      )}

      {meals.map(({ slot, recipe, uses }, i) => (
        <article key={slot.day} className={styles.meal}>
          <div className={styles.meta}>
            <span>{slot.day}</span>
            <span aria-hidden="true">·</span>
            <span>{recipe.minutes} min</span>
            {recipe.cuisine !== 'everyday' && (
              <>
                <span aria-hidden="true">·</span>
                <span>{CUISINE_LABELS[recipe.cuisine]}</span>
              </>
            )}
          </div>
          <h2 className={styles.name}>{recipe.name}</h2>
          {uses.length > 0 && (
            <div className={styles.uses}>
              {uses.map((u) => (
                <FreshnessChip key={u.id} spoils={u.spoils} size="sm">
                  {u.name}
                </FreshnessChip>
              ))}
            </div>
          )}
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.recipe}
              aria-label={`Recipe for ${recipe.name}`}
              onClick={() => setOpenRecipe(recipe.id)}
            >
              Recipe
              <Icon name="arrowUpRight" size={16} />
            </button>
            <Button
              variant="secondary"
              size="md"
              aria-label={`Swap ${slot.day} dinner`}
              onClick={() => dispatch({ type: 'swap', index: i })}
            >
              <Icon name="swap" size={16} />
              Swap
            </Button>
          </div>
        </article>
      ))}
      <p className={styles.disclaimer}>
        Diet and allergen tags can contain errors. Check ingredients if you have an allergy.
      </p>

      <RecipeDialog recipeId={openRecipe} onClose={() => setOpenRecipe(null)} />
    </MobileScreen>
  );
}
