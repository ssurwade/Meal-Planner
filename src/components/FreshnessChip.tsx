import type { ReactNode } from 'react';
import type { Freshness } from '../lib/types';
import styles from './FreshnessChip.module.css';

interface FreshnessChipProps {
  spoils: Freshness;
  size?: 'sm' | 'md';
  children: ReactNode;
}

/** Pill tinted by how soon an ingredient spoils (red → amber → green). */
export function FreshnessChip({ spoils, size = 'md', children }: FreshnessChipProps) {
  return <span className={`${styles.chip} ${styles[size]} ${styles[spoils]}`}>{children}</span>;
}
