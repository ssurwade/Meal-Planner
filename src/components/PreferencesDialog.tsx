import { useEffect, useState } from 'react';
import { CUISINE_LABELS, EXCLUSION_LABELS, type Cuisine, type Exclusion, type Preferences } from '../lib/types';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { Segmented } from './Segmented';
import styles from './PreferencesDialog.module.css';

/** Summary tags shown in the Quick-add footer, e.g. ["4 dinners", "Under 40 min", "No pork"]. */
export function preferenceTags(p: Preferences): string[] {
  return [
    `${p.dinners} dinners`,
    p.maxMinutes ? `Under ${p.maxMinutes} min` : 'Any length',
    ...p.exclude.map((e) => EXCLUSION_LABELS[e]),
    ...(p.cuisines.length ? [`Prefers ${p.cuisines.map((c) => CUISINE_LABELS[c]).join(', ')}`] : []),
  ];
}

const EXCLUSIONS = Object.keys(EXCLUSION_LABELS) as Exclusion[];
const CUISINES = (Object.keys(CUISINE_LABELS) as Cuisine[]).filter((c) => c !== 'everyday');

interface Props {
  open: boolean;
  prefs: Preferences;
  onClose: () => void;
  onSave: (prefs: Preferences) => void;
}

export function PreferencesDialog({ open, prefs, onClose, onSave }: Props) {
  const [draft, setDraft] = useState(prefs);
  useEffect(() => {
    if (open) setDraft(prefs);
  }, [open, prefs]);

  function toggleCuisine(c: Cuisine) {
    setDraft((d) => ({
      ...d,
      cuisines: d.cuisines.includes(c) ? d.cuisines.filter((x) => x !== c) : [...d.cuisines, c],
    }));
  }

  function toggleExclusion(e: Exclusion) {
    setDraft((d) => ({
      ...d,
      exclude: d.exclude.includes(e) ? d.exclude.filter((x) => x !== e) : [...d.exclude, e],
    }));
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Dinner preferences"
      footer={
        <Button
          block
          onClick={() => {
            onSave(draft);
            onClose();
          }}
        >
          Save preferences
        </Button>
      }
    >
      <fieldset className={styles.field}>
        <legend className={styles.legend}>Dinners this week</legend>
        <Segmented
          label="Dinners this week"
          options={[3, 4, 5].map((n) => ({ value: n as Preferences['dinners'], label: String(n) }))}
          value={draft.dinners}
          onChange={(dinners) => setDraft((d) => ({ ...d, dinners }))}
        />
      </fieldset>
      <fieldset className={styles.field}>
        <legend className={styles.legend}>Longest cooking time</legend>
        <Segmented
          label="Longest cooking time"
          options={[
            { value: 30 as Preferences['maxMinutes'], label: '30 min' },
            { value: 40 as Preferences['maxMinutes'], label: '40 min' },
            { value: 60 as Preferences['maxMinutes'], label: '60 min' },
            { value: null as Preferences['maxMinutes'], label: 'Any' },
          ]}
          value={draft.maxMinutes}
          onChange={(maxMinutes) => setDraft((d) => ({ ...d, maxMinutes }))}
        />
      </fieldset>
      <fieldset className={styles.field}>
        <legend className={styles.legend}>Cuisines you enjoy most</legend>
        <p className={styles.hint}>We'll favour these, but still use up what's going off first.</p>
        {[CUISINES.slice(0, 3), CUISINES.slice(3)].map((row) => (
          <Segmented
            key={row.join()}
            label="Cuisines you enjoy most"
            options={row.map((c) => ({ value: c, label: CUISINE_LABELS[c] }))}
            isPressed={(c) => draft.cuisines.includes(c)}
            onChange={toggleCuisine}
          />
        ))}
      </fieldset>
      <fieldset className={styles.field}>
        <legend className={styles.legend}>Leave out</legend>
        <Segmented
          label="Leave out"
          options={EXCLUSIONS.map((e) => ({ value: e, label: e.charAt(0).toUpperCase() + e.slice(1), tone: 'today' as const }))}
          isPressed={(e) => draft.exclude.includes(e)}
          onChange={toggleExclusion}
        />
      </fieldset>
    </Dialog>
  );
}
