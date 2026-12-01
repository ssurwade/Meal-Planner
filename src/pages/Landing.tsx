import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ButtonAnchor } from '../components/Button';
import { EmailSignupForm } from '../components/EmailSignupForm';
import { FreshnessChip } from '../components/FreshnessChip';
import { Icon, type IconName } from '../components/Icon';
import type { Freshness } from '../lib/types';
import styles from './Landing.module.css';

const goingOff: { label: string; spoils: Freshness }[] = [
  { label: 'Spinach · today', spoils: 'today' },
  { label: 'Chicken thighs · today', spoils: 'today' },
  { label: 'Cilantro · 2–3 days', spoils: 'soon' },
  { label: 'Greek yogurt · 2–3 days', spoils: 'soon' },
  { label: 'Bell peppers · this week', spoils: 'week' },
];

const previewMeals = [
  { day: 'Mon', name: 'Chicken thighs with garlicky spinach' },
  { day: 'Tue', name: 'Chicken fajitas with cilantro yogurt' },
  { day: 'Thu', name: 'Chickpea and spinach curry' },
  { day: 'Sat', name: 'Feta-stuffed peppers' },
];

const steps = [
  {
    title: "List what's going off",
    body: "Type 5–10 items with a rough amount and when they'll spoil: today, in 2–3 days, or this week. Built to take under a minute.",
  },
  {
    title: 'Get 3–5 dinners',
    body: "Real recipes that share ingredients, so half a bunch of cilantro gets used, not tossed. Swap any meal you don't fancy.",
  },
  {
    title: 'Shop once',
    body: "One list of only what's missing, with quantities added up across meals and grouped by aisle.",
  },
];

const differentiators: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'bookCheck',
    title: 'Real, tested recipes',
    body: 'Every dinner links to its source recipe. Nothing is made up by AI.',
  },
  {
    icon: 'calendar',
    title: 'Planned as a week',
    body: 'Dinners share ingredients and use the soonest-to-spoil first, instead of one recipe at a time.',
  },
  {
    icon: 'list',
    title: 'A quick typed list',
    body: "Photos miss items and amounts. You type what's there; we never guess.",
  },
];

/** In-page jump that doesn't fight the hash router. */
function scrollTo(id: string) {
  return (e: MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el?.querySelector<HTMLElement>('input, h2')?.focus({ preventScroll: true });
  };
}

export function Landing() {
  return (
    <div className={styles.page}>
      <header className={styles.siteHeader}>
        <Link to="/" className={styles.brand}>
          <Icon name="leaf" size={28} className={styles.brandMark} />
          <span className={styles.brandName}>Use-It-Up</span>
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          <a href="#how" className={styles.navLink} onClick={scrollTo('how')}>
            How it works
          </a>
          <Link to="/app" className={styles.navLink}>
            Try the planner
          </Link>
          <ButtonAnchor href="#signup" size="pill" onClick={scrollTo('signup')}>
            Get early access
          </ButtonAnchor>
        </nav>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>A weekly dinner planner for couples</p>
            <h1 className={styles.heroTitle}>Dinners built around what's about to go off.</h1>
            <p className={styles.heroLede}>
              List the perishables in your fridge. We plan 3–5 real, tested dinners that use the soonest-to-spoil
              first, plus one shopping list for only what's missing.
            </p>
            <EmailSignupForm id="signup" />
            <p className={styles.smallPrint}>
              Early plans are put together by hand while we test the idea. No app to install.{' '}
              <Link to="/app">Or try the prototype planner now</Link>.
            </p>
          </div>

          <div className={styles.previewCard} aria-label="Example plan">
            <div className={styles.previewGroup}>
              <p className={styles.cardLabel}>Going off soon</p>
              <div className={styles.chips}>
                {goingOff.map((item) => (
                  <FreshnessChip key={item.label} spoils={item.spoils}>
                    {item.label}
                  </FreshnessChip>
                ))}
              </div>
            </div>
            <div className={styles.flowHint}>
              <Icon name="arrowDown" />
              <span>Planned in spoilage order</span>
            </div>
            <ul className={styles.mealList}>
              {previewMeals.map((meal) => (
                <li key={meal.day} className={styles.mealRow}>
                  <span className={styles.mealDay}>{meal.day}</span>
                  <span className={styles.mealName}>{meal.name}</span>
                </li>
              ))}
            </ul>
            <div className={styles.previewFooter}>
              <span className={styles.previewWin}>Uses all 5 going-off items</span>
              <span>7 things to buy</span>
            </div>
          </div>
        </section>

        <section id="how" className={styles.howBand}>
          <div className={styles.howInner}>
            <h2 className={styles.sectionTitle}>How it works</h2>
            <ol className={styles.steps}>
              {steps.map((step, i) => (
                <li key={step.title} className={styles.step}>
                  <span className={styles.stepNumber} aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.bodyMuted}>{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.why}>
          <h2 className={`${styles.sectionTitle} ${styles.whyTitle}`}>Not another fridge-photo recipe generator</h2>
          <div className={styles.cards}>
            {differentiators.map((d) => (
              <div key={d.title} className={styles.card}>
                <Icon name={d.icon} size={28} className={styles.cardIcon} />
                <h3 className={styles.cardTitle}>{d.title}</h3>
                <p className={styles.bodyMuted}>{d.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.ctaWrap}>
          <div className={styles.cta}>
            <h2 className={styles.ctaTitle}>Stop buying cilantro twice.</h2>
            <p className={styles.ctaLede}>
              Join the early group and get your first week of dinners from what's already in your fridge.
            </p>
            <EmailSignupForm tone="dark" />
          </div>
        </section>
      </main>

      <footer className={styles.siteFooter}>
        <span>Diet and allergen tags can contain errors. Always check ingredients if you have an allergy.</span>
        {/* TODO: point to the real privacy policy once it exists. */}
        <span>
          © {new Date().getFullYear()} Use-It-Up · <a href="#">Privacy</a>
        </span>
      </footer>
    </div>
  );
}
