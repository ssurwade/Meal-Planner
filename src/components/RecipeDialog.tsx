import { formatQty, isStaple, itemMatches } from '../lib/planner';
import { recipesById } from '../lib/recipes';
import { useAppState } from '../state/AppState';
import { Dialog } from './Dialog';
import { Icon } from './Icon';
import styles from './RecipeDialog.module.css';

interface Props {
  recipeId: string | null;
  onClose: () => void;
}

/** Ingredient list for a planned dinner, marking what's in the fridge, already at home, or to buy. */
export function RecipeDialog({ recipeId, onClose }: Props) {
  const { state } = useAppState();
  const recipe = recipeId ? recipesById.get(recipeId) : undefined;

  return (
    <Dialog open={!!recipe} onClose={onClose} title={recipe?.name ?? 'Recipe'}>
      {recipe && (
        <>
          <p className={styles.meta}>
            {recipe.minutes} min · serves 2
          </p>
          <ul className={styles.list}>
            {recipe.ingredients.map((ing) => {
              const inFridge = state.items.some((it) => itemMatches(it.name, ing));
              const staple = isStaple(ing, state.staples);
              return (
                <li key={ing.name} className={styles.row}>
                  <span className={styles.name}>{ing.name}</span>
                  <span className={styles.qty}>{formatQty(ing.qty, ing.unit)}</span>
                  <span className={`${styles.badge} ${inFridge ? styles.fridge : staple ? styles.pantry : styles.buy}`}>
                    {inFridge ? 'In fridge' : staple ? 'At home' : 'To buy'}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className={styles.note}>
            Prototype: method and source recipe links aren't wired up yet.{' '}
            <a
              href={`https://www.bbcgoodfood.com/search?q=${encodeURIComponent(recipe.name)}`}
              target="_blank"
              rel="noreferrer"
              className={styles.search}
            >
              Search for a method
              <Icon name="arrowUpRight" size={14} />
            </a>
          </p>
        </>
      )}
    </Dialog>
  );
}
