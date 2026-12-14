"use client";

import { type ReactNode, useEffect, useState } from "react";

import styles from "@/features/journeys/components/journey-sketch.module.css";

const weekdayInitials = ["M", "T", "W", "T", "F", "S", "S"];

function startOfDay(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

function msUntilTomorrow(now: Date) {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return tomorrow.getTime() - now.getTime() + 1000;
}

/** A small month calendar that follows the learner's own clock and rolls over at midnight. */
export function LiveCalendar() {
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    let timer: number;
    const tick = () => {
      const now = new Date();
      setToday(startOfDay(now));
      timer = window.setTimeout(tick, msUntilTomorrow(now));
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  if (!today) {
    return (
      <Hanger>
        <div aria-hidden="true" className={styles.calendar} style={{ minHeight: "9.5rem" }} />
      </Hanger>
    );
  }

  const year = today.getFullYear();
  const month = today.getMonth();
  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = today.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const fullDate = today.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    weekday: "long",
    year: "numeric",
  });

  return (
    <Hanger>
      <figure aria-label={`Today is ${fullDate}`} className={styles.calendar} role="img">
        <figcaption
          aria-hidden="true"
          className="mb-1 text-center font-serif-display text-sm leading-5"
        >
          {monthLabel}
        </figcaption>
        <div aria-hidden="true" className={styles.calendarGrid}>
          {weekdayInitials.map((initial, index) => (
            <span className={styles.calendarWeekday} key={`${initial}-${index}`}>
              {initial}
            </span>
          ))}
          {Array.from({ length: leadingBlanks }, (_, index) => (
            <span className={styles.calendarCell} key={`blank-${index}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, index) => {
            const day = index + 1;
            const state =
              day < today.getDate()
                ? styles.calendarPast
                : day === today.getDate()
                  ? styles.calendarToday
                  : "";
            return (
              <span className={`${styles.calendarCell} ${state}`} key={day}>
                <span className="relative">{day}</span>
              </span>
            );
          })}
        </div>
      </figure>
    </Hanger>
  );
}

/** A nail and cord the calendar hangs from; hovering swings it on that hinge. */
function Hanger({ children }: { children: ReactNode }) {
  return (
    <div className={styles.calendarMount} data-calendar-hanger>
      <span aria-hidden="true" className={styles.calendarNail} />
      <div className={styles.calendarSwing}>
        <svg aria-hidden="true" className={styles.calendarCord} fill="none" viewBox="0 0 96 18">
          <path
            d="M48 1 L10 17 M48 1 L86 17"
            stroke="#3f352f"
            strokeLinecap="round"
            strokeWidth="1.6"
          />
        </svg>
        {children}
      </div>
    </div>
  );
}
