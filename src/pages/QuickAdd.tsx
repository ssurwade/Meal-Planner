import { useId, useState, type FormEvent } from 'react';
import { Button, ButtonLink } from '../components/Button';
import { Icon } from '../components/Icon';
import { MobileScreen, screenText } from '../components/MobileScreen';
import { PantryDialog } from '../components/PantryDialog';
import { PreferencesDialog, preferenceTags } from '../components/PreferencesDialog';
import { Segmented } from '../components/Segmented';
import { Tag } from '../components/Tag';
import { parseItem } from '../lib/parseItem';
import { FRESHNESS_LABELS, FRESHNESS_ORDER } from '../lib/types';
import { useAppState } from '../state/AppState';
import styles from './QuickAdd.module.css';

const spoilOptions = FRESHNESS_ORDER.map((f) => ({ value: f, label: FRESHNESS_LABELS[f], tone: f }));

export function QuickAdd() {
  const inputId = useId();
  const { state, dispatch } = useAppState();
  const { items, prefs } = state;
  const [draft, setDraft] = useState('');
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [homeOpen, setHomeOpen] = useState(false);

  function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { name, amount } = parseItem(draft);
    if (!name) return;
    dispatch({ type: 'addItem', name, amount });
    setDraft('');
  }

  return (
    <MobileScreen
      header={
        <>
          <p className={screenText.eyebrow}>Step 1 of 2</p>
          <h1 className={screenText.title}>What's going off soon?</h1>
          <p className={screenText.lede}>Add 5–10 items. Rough amounts are fine.</p>
        </>
      }
      toolbar={
        <form className={styles.addForm} onSubmit={addItem}>
          <label htmlFor={inputId} className={styles.addLabel}>
            Add an item
          </label>
          <div className={styles.addRow}>
            <input
              id={inputId}
              type="text"
              placeholder="e.g. mushrooms, 200 g"
              autoComplete="off"
              enterKeyHint="done"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className={styles.addInput}
            />
            <Button type="submit" variant="dark" aria-label="Add item" className={styles.addButton}>
              <Icon name="plus" size={22} strokeWidth={2.2} />
            </Button>
          </div>
        </form>
      }
      bodyGap={10}
      footer={
        <div className={styles.footerStack}>
          <div className={styles.prefs}>
            {preferenceTags(prefs).map((p) => (
              <Tag key={p}>{p}</Tag>
            ))}
            <button type="button" className={styles.prefsEdit} onClick={() => setPrefsOpen(true)}>
              Edit<span className="visually-hidden"> dinner preferences</span>
            </button>
          </div>
          {items.length > 0 ? (
            <ButtonLink to="/app/plan" block>
              Plan my dinners
              <Icon name="arrowRight" />
            </ButtonLink>
          ) : (
            <Button block disabled>
              Add an item to plan
            </Button>
          )}
        </div>
      }
    >
      <div className={styles.countRow}>
        <p className={styles.count} aria-live="polite">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </p>
        {items.length > 0 && (
          <button
            type="button"
            className={styles.textButton}
            onClick={() => {
              if (window.confirm('Clear all items from your list?')) dispatch({ type: 'clearItems' });
            }}
          >
            Clear list
          </button>
        )}
      </div>
      {items.length === 0 && (
        <p className={styles.empty}>Nothing yet. Start with whatever you'd hate to throw away this week.</p>
      )}
      {items.map((item) => (
        <div key={item.id} className={styles.itemCard}>
          <div className={styles.itemHead}>
            <span className={styles.itemName}>{item.name}</span>
            {item.amount && <span className={styles.itemAmount}>{item.amount}</span>}
            <button
              type="button"
              className={styles.remove}
              aria-label={`Remove ${item.name}`}
              onClick={() => dispatch({ type: 'removeItem', id: item.id })}
            >
              <Icon name="x" size={18} />
            </button>
          </div>
          <Segmented
            label={`When does ${item.name} spoil?`}
            options={spoilOptions}
            value={item.spoils}
            onChange={(spoils) => dispatch({ type: 'setSpoils', id: item.id, spoils })}
          />
        </div>
      ))}

      <section className={styles.home} aria-labelledby="home-title">
        <div className={styles.homeHead}>
          <h2 id="home-title" className={styles.homeTitle}>
            Already at home
          </h2>
          <button type="button" className={styles.textButton} onClick={() => setHomeOpen(true)}>
            Add or edit<span className="visually-hidden"> what's already at home</span>
          </button>
        </div>
        <p className={styles.homeHelp}>
          Things that keep, like rice, cans and spices. Dinners can use them and they stay off your shopping list.
        </p>
        {state.staples.length > 0 ? (
          <ul className={styles.homeChips}>
            {state.staples.map((s) => (
              <li key={s}>
                <Tag>{s}</Tag>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.homeHelp}>Nothing added yet.</p>
        )}
      </section>

      <PantryDialog
        open={homeOpen}
        staples={state.staples}
        onClose={() => setHomeOpen(false)}
        onSave={(staples) => dispatch({ type: 'setStaples', staples })}
      />

      <PreferencesDialog
        open={prefsOpen}
        prefs={prefs}
        onClose={() => setPrefsOpen(false)}
        onSave={(next) => dispatch({ type: 'setPrefs', prefs: next })}
      />
    </MobileScreen>
  );
}
