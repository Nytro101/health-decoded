"use client";

import { useEffect } from "react";

import styles from "@/features/journeys/components/journey-sketch.module.css";
import {
  acknowledgeLearningStreakNoticeAction,
  captureBrowserTimezoneAction,
} from "@/features/streaks/actions/learning-streak.actions";
import type { LearningStreak } from "@/features/streaks/types/learning-streak";
import { StreakFlame } from "@/features/streaks/components/streak-flame";

export function LearningStreakPanel({ streak }: { streak: LearningStreak }) {
  useEffect(() => {
    if (streak.pendingNotice) void acknowledgeLearningStreakNoticeAction();
  }, [streak.pendingNotice]);

  useEffect(() => {
    const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (browserTimezone) void captureBrowserTimezoneAction(browserTimezone);
  }, []);

  const dayLabel = streak.currentStreak === 1 ? "day" : "days";
  const freezeLabel = streak.freezeBalance === 1 ? "freeze" : "freezes";
  const isFirstDay = streak.currentStreak === 1 && streak.longestStreak === 1;
  const streakHeading =
    streak.currentStreak === 0
      ? "Your first learning day starts when you do"
      : isFirstDay
        ? "Your learning streak starts today"
        : `${streak.currentStreak} learning ${dayLabel} in a row`;
  return (
    <section
      aria-labelledby="learning-streak-heading"
      className={`${styles.ink} ${styles.box} flex h-full flex-col p-5 text-[#3f352f] sm:p-6`}
    >
      <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#8a5a26]">
        Learning streak
      </p>
      <div className="mt-3 flex items-center gap-3">
        <StreakFlame active={streak.isStreakActive} />
        <h3
          className="font-serif-display text-xl leading-7 sm:text-2xl"
          id="learning-streak-heading"
        >
          {streakHeading}
        </h3>
      </div>
      <p className="mt-2 text-sm leading-6 text-[#3f352f]/70">
        {streak.currentStreak === 0
          ? "You’re at the start. Nothing is behind, and there is no deadline."
          : "This reflects activity in Health Decoded, not your health or treatment progress."}
      </p>
      <span aria-hidden="true" className={`${styles.wavyLine} my-4`} />
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={styles.freezeCount}>
          {streak.freezeBalance}
        </span>
        <div>
          <p className={`${styles.plainUnderline} text-base font-medium`}>
            <span className="sr-only">{streak.freezeBalance} </span>
            Streak {freezeLabel} available
          </p>
          <p className="mt-1 text-sm leading-6 text-[#3f352f]/70">
            A freeze is used automatically to protect a missed day.
          </p>
        </div>
      </div>
      {streak.pendingNotice ? (
        <p aria-live="polite" className="mt-4 text-sm font-medium" role="status">
          {streak.pendingNotice === "freeze_used"
            ? "A streak freeze covered the missed day."
            : "Your previous streak ended. Your next learning day starts a new streak."}
        </p>
      ) : null}
    </section>
  );
}
