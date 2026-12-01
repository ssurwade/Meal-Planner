import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import styles from './MobileScreen.module.css';

interface MobileScreenProps {
  /** Optional "‹ Label" link above the header. */
  back?: { to: string; label: string };
  header: ReactNode;
  /** Pinned under the header, outside the scroll area (e.g. the add-item field). */
  toolbar?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  bodyGap?: number;
}

/**
 * App-screen shell: back link, header, scrolling body and a white bottom action bar.
 * Fills the viewport on phones and is centred at phone width on larger screens.
 */
export function MobileScreen({ back, header, toolbar, children, footer, bodyGap = 12 }: MobileScreenProps) {
  return (
    <div className={styles.screen}>
      {back && (
        <div className={styles.backRow}>
          <Link to={back.to} className={styles.back}>
            <Icon name="chevronLeft" />
            {back.label}
          </Link>
        </div>
      )}
      <header className={back ? styles.headerAfterBack : styles.header}>{header}</header>
      {toolbar}
      <main className={styles.body} style={{ gap: bodyGap }}>
        {children}
      </main>
      <footer className={styles.footer}>{footer}</footer>
    </div>
  );
}

/** Header typography shared by the app screens: `title`, `eyebrow`, `lede`. */
export const screenText = styles;
