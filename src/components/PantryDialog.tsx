import { useEffect, useId, useState, type FormEvent } from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { Segmented } from './Segmented';
import styles from './PantryDialog.module.css';

const COMMON = ['salt', 'pepper', 'oil', 'cumin', 'garlic', 'onion', 'basmati rice', 'soy sauce', 'stock cubes', 'paprika', 'chopped tomatoes', 'lemon'];

interface Props {
  open: boolean;
  staples: string[];
  onClose: () => void;
  onSave: (staples: string[]) => void;
}

/** Choose what's always at home, so it never lands on the shopping list. */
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
    const s = custom.trim().toLowerCase();
    if (s && !draft.includes(s)) setDraft((d) => [...d, s]);
    setCustom('');
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Pantry staples"
      footer={
        <Button
          block
          onClick={() => {
            onSave(draft);
            onClose();
          }}
        >
          Save staples
        </Button>
      }
    >
      <p className={styles.help}>We assume these are at home and leave them off the list.</p>
      <div className={styles.grid}>
        {chunk(options, 3).map((row) => (
          <Segmented
            key={row.join()}
            label="Pantry staples"
            options={row.map((s) => ({ value: s, label: s }))}
            isPressed={(s) => draft.includes(s)}
            onChange={toggle}
          />
        ))}
      </div>
      <form className={styles.add} onSubmit={addCustom}>
        <label htmlFor={inputId} className={styles.label}>
          Add another staple
        </label>
        <div className={styles.addRow}>
          <input
            id={inputId}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="e.g. butter"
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
