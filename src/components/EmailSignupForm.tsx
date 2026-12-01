import { useId, useState, type FormEvent } from 'react';
import { Button } from './Button';
import styles from './EmailSignupForm.module.css';

interface EmailSignupFormProps {
  /** `dark` sits on the ink-coloured CTA band. */
  tone?: 'light' | 'dark';
  id?: string;
  className?: string;
}

export function EmailSignupForm({ tone = 'light', id, className }: EmailSignupFormProps) {
  const inputId = useId();
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Prototype: there's no waitlist backend yet, so the address isn't stored or sent.
    // Replace with a POST to the waitlist service before launch.
    setSubmitted(true);
    event.currentTarget.reset();
  }

  return (
    <form id={id} className={`${styles.form} ${styles[tone]} ${className ?? ''}`} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor={inputId} className={styles.label}>
          Email
        </label>
        <input
          id={inputId}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className={styles.input}
        />
      </div>
      <Button type="submit" variant={tone === 'dark' ? 'mint' : 'primary'}>
        Get my first plan
      </Button>
      <p className={styles.status} role="status">
        {submitted ? "Thanks! This prototype doesn't send email yet, so try the planner meanwhile." : ''}
      </p>
    </form>
  );
}
