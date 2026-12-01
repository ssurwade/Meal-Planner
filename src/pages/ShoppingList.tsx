import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { MobileScreen, screenText } from '../components/MobileScreen';
import { PantryDialog } from '../components/PantryDialog';
import type { ShoppingAisle } from '../lib/planner';
import { useAppState } from '../state/AppState';
import styles from './ShoppingList.module.css';

function listAsText(list: ShoppingAisle[], checked: string[]): string {
  return list
    .map((aisle) => {
      const lines = aisle.items.filter((it) => !checked.includes(it.key)).map((it) => `- ${it.name} (${it.qty})`);
      return lines.length ? [aisle.name, ...lines].join('\n') : '';
    })
    .filter(Boolean)
    .join('\n\n');
}

function joinList(words: string[]): string {
  return words.length <= 1 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
}

export function ShoppingList() {
  const { state, dispatch, plan, shopping } = useAppState();
  const [status, setStatus] = useState('');
  const [pantryOpen, setPantryOpen] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(listAsText(shopping, state.checked));
      setStatus('Shopping list copied.');
    } catch {
      setStatus("Couldn't copy. Your browser blocked clipboard access.");
    }
  }

  async function share() {
    const text = listAsText(shopping, state.checked);
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Shopping list', text });
        setStatus('');
      } catch {
        // Share sheet dismissed: nothing to do.
      }
    } else {
      await copy();
    }
  }

  const empty = shopping.length === 0;

  return (
    <MobileScreen
      back={{ to: '/app/plan', label: 'Dinners' }}
      header={
        <>
          <h1 className={screenText.title}>Shopping list</h1>
          <p className={screenText.lede}>
            Only what's missing for {plan.length} {plan.length === 1 ? 'dinner' : 'dinners'}, by aisle.
          </p>
        </>
      }
      bodyGap={18}
      footer={
        <>
          <div className={styles.actions}>
            <Button variant="secondary" block onClick={copy} disabled={empty}>
              <Icon name="copy" size={18} />
              Copy
            </Button>
            <Button block onClick={share} disabled={empty}>
              <Icon name="share" size={18} />
              Send to partner
            </Button>
          </div>
          <p role="status" className={styles.status}>
            {status}
          </p>
        </>
      }
    >
      {plan.length === 0 && (
        <p className={styles.pantry}>
          No dinners planned yet. <Link to="/app">Add what's going off</Link> to get a list.
        </p>
      )}
      {plan.length > 0 && empty && (
        <p className={styles.pantry}>Nothing to buy. You've got everything for this week's dinners.</p>
      )}
      {shopping.map((aisle) => (
        <section key={aisle.name} className={styles.aisle}>
          <h2 className={styles.aisleName}>{aisle.name}</h2>
          <div className={styles.rows}>
            {aisle.items.map((it) => {
              const id = `buy-${it.key.replace(/\W+/g, '-')}`;
              return (
                <label key={it.key} htmlFor={id} className={styles.row}>
                  <input
                    id={id}
                    type="checkbox"
                    className={styles.check}
                    checked={state.checked.includes(it.key)}
                    onChange={() => dispatch({ type: 'toggleChecked', key: it.key })}
                  />
                  <span className={styles.itemText}>
                    <span className={styles.itemName}>{it.name}</span>
                    <span className={styles.itemFor}>For {it.forDays.join(', ')}</span>
                  </span>
                  <span className={styles.qty}>{it.qty}</span>
                </label>
              );
            })}
          </div>
        </section>
      ))}
      <div className={styles.pantry}>
        Already at home: {state.staples.length ? joinList(state.staples) : 'nothing yet'}.{' '}
        <button type="button" className={styles.pantryEdit} onClick={() => setPantryOpen(true)}>
          Edit<span className="visually-hidden"> what’s already at home</span>
        </button>
      </div>

      <PantryDialog
        open={pantryOpen}
        staples={state.staples}
        onClose={() => setPantryOpen(false)}
        onSave={(staples) => dispatch({ type: 'setStaples', staples })}
      />
    </MobileScreen>
  );
}
