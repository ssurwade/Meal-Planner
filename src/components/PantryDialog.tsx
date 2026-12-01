import { useEffect, useId, useState, type FormEvent } from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { Segmented } from './Segmented';
import styles from './PantryDialog.module.css';

/** Long-keeping things people commonly have; tap to mark as at home. */
const COMMON = [
  'salt', 'pepper', 'oil', 'cumin', 'turmeric', 'garam masala',
  'chilli powder', 'paprika', 'soy sauce',
  'garlic', 'onion', 'lemon', 'eggs', 'basmati rice', 'pasta',
  'chickpeas', 'chopped tomatoes', 'stock cubes',
];

interface Props {
  open: boolean;
  staples: string[];
  onClose: () => void;
  onSave: (staples: string[]) => void;
}

/** Edit what's already at home (keeps a while), so the planner uses it and the list leaves it off. */
export function PantryDialog({ open, staples, onClose, onSave }: Props) {
  const inputId = useId();
  const [draft, setDraft] = useState(staples);
  const [custom, setCustom] = useState('');
  useEffect(() => {
    if (open) setDraft(staples);
  }, [open, staples]);

  const options = [...COMMON, ...draft.filter((s) => !COMMON.includes(s))];

  function toggle(s: string) {
    setDraft((d) => (d.includes(s) ? d.filter((x) => x !== s) : [...d, s]));
  }

  function addCustom(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const added = custom
      .split(',')
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean);
    setDraft((d) => [...d, ...added.filter((x, i) => !d.includes(x) && added.indexOf(x) === i)]);
    setCustom('');
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Already at home"
      footer={
        <Button
          block
          onClick={() => {
            onSave(draft);
            onClose();
          }}
        >
          Save
        </Button>
      }
    >
      <p className={styles.help}>Things that keep, like cans, rice and spices. Tap to add or remove. Dinners can use them, and they stay off your shopping list.</p>
      <div className={styles.grid}>
        {chunk(options, 3).map((row) => (
          <Segmented
            key={row.join()}
            label="Already at home"
            options={row.map((s) => ({ value: s, label: s }))}
            isPressed={(s) => draft.includes(s)}
            onChange={toggle}
          />
        ))}
      </div>
      <form className={styles.add} onSubmit={addCustom}>
        <label htmlFor={inputId} className={styles.label}>
          Add something else
        </label>
        <div className={styles.addRow}>
          <input
            id={inputId}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="e.g. feta, frozen peas"
            className={styles.input}
          />
          <Button type="submit" variant="secondary">
            Add
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function chunk<T>(arr: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}
