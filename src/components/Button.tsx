import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'dark' | 'mint';
type Size = 'lg' | 'md' | 'pill';

interface StyleProps {
  variant?: Variant;
  size?: Size;
  /** Full-width bottom-bar CTA used on the mobile screens. */
  block?: boolean;
  className?: string;
}

function buttonClass({ variant = 'primary', size = 'lg', block, className }: StyleProps) {
  return [styles.button, styles[variant], styles[size], block && styles.block, className]
    .filter(Boolean)
    .join(' ');
}

type ButtonProps = StyleProps & ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

export function Button({ variant, size, block, className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass({ variant, size, block, className })} {...rest} />;
}

type ButtonLinkProps = StyleProps & LinkProps;

/** A router link that looks like a button (navigation, not an action). */
export function ButtonLink({ variant, size, block, className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass({ variant, size, block, className })} {...rest} />;
}

/** Same styling for in-page anchors (e.g. `#signup`). */
export function ButtonAnchor({
  variant,
  size,
  block,
  className,
  ...rest
}: StyleProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={buttonClass({ variant, size, block, className })} {...rest} />;
}
