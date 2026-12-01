import { useEffect, useState } from 'react';
import { EXCLUSION_LABELS, type Exclusion, type Preferences } from '../lib/types';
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
  ];
}

const EXCLUSIONS = Object.keys(EXCLUSION_LABELS) as Exclusion[];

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
