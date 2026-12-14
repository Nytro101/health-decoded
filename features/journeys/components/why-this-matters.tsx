import styles from "@/features/journeys/components/journey-sketch.module.css";
import { LiveCalendar } from "@/features/journeys/components/live-calendar";

export function WhyThisMatters({ text }: { text: string }) {
  return (
    <section aria-labelledby="why-this-matters" className={`${styles.ink} ${styles.whyGrid}`}>
      <h3
        className={`${styles.whyHeading} ${styles.plainUnderline} self-start pt-1 text-sm font-bold uppercase tracking-[0.14em] text-[#3f352f]`}
        id="why-this-matters"
      >
        Why this matters today
      </h3>
      <div className={styles.whyCalendar}>
        <LiveCalendar />
      </div>
      <p
        className={`${styles.whyText} text-pretty font-serif-display text-xl leading-8 text-[#3f352f] sm:text-2xl sm:leading-9`}
      >
        {text}
      </p>
    </section>
  );
}
