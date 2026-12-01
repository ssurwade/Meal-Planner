import styles from './Segmented.module.css';

export type SegmentTone = 'today' | 'soon' | 'week';

interface Option<T> {
  value: T;
  label: string;
  /** Colour when selected; defaults to the green "week" tone. */
  tone?: SegmentTone;
}

interface SegmentedProps<T> {
  label: string;
  options: Option<T>[];
  /** Single-select value; ignored when `isPressed` is given. */
  value?: T;
  onChange: (value: T) => void;
  /** Multi-select: each option's own pressed state. */
  isPressed?: (value: T) => boolean;
}

/** Row of equal-width toggle buttons (aria-pressed), as used for spoil time and preferences. */
export function Segmented<T extends string | number | null>({ label, options, value, onChange, isPressed }: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={styles.group}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const pressed = isPressed ? isPressed(o.value) : o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={pressed}
            className={`${styles.segment} ${pressed ? styles[o.tone ?? 'week'] : ''}`}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
