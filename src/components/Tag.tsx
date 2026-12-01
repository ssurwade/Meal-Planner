import type { ReactNode } from 'react';
import styles from './Tag.module.css';

interface TagProps {
  tone?: 'neutral' | 'positive';
  children: ReactNode;
}

/** Small rounded-rectangle summary tag ("7 to buy", "Under 40 min"). */
export function Tag({ tone = 'neutral', children }: TagProps) {
  return <span className={`${styles.tag} ${styles[tone]}`}>{children}</span>;
}
