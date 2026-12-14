import styles from "@/features/journeys/components/journey-sketch.module.css";
import type { WeekDay } from "@/features/journeys/lib/learning-week";
import type { JourneyWeek } from "@/features/journeys/types/journey-week";
import { StreakFlame } from "@/features/streaks/components/streak-flame";

const flameOutline =
  "M28 2c4 12-7 16-3 27 3-5 10-8 11-17 12 13 17 25 11 39-3 8-10 11-19 11C12 62 5 51 8 38c2-10 10-15 13-25 1 9 3 12 7 16 4-9-2-17 0-27Z";

const stateLabels: Record<WeekDay["state"], string> = {
  learned: "learned",
  missed: "no learning",
  today: "today, not yet",
  upcoming: "still ahead",
};

function DayIcon({ state }: { state: WeekDay["state"] }) {
  if (state === "learned") return <StreakFlame active />;
  if (state === "missed") {
    return (
      <svg aria-hidden="true" fill="none" viewBox="0 0 48 48">
        <path
          d="M10 11c9 8 19 18 28 27M38 10C28 19 19 28 10 38"
          stroke="#3f352f"
          strokeLinecap="round"
          strokeOpacity=".7"
          strokeWidth="4"
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 56 64">
      <path
        d={flameOutline}
        stroke={state === "today" ? "#d95d28" : "#3f352f"}
        strokeDasharray={state === "today" ? "5 4" : undefined}
        strokeLinejoin="round"
        strokeOpacity={state === "today" ? 0.9 : 0.45}
        strokeWidth="2.5"
      />
    </svg>
  );
}

export function JourneyWeekActivity({ week }: { week: JourneyWeek }) {
  const columns = [
    [
      ["Minutes spent", week.stats.minutesSpent],
      ["Lessons learnt", week.stats.lessonsLearned],
      ["Questions asked", week.stats.questionsAsked],
    ],
    [
      ["Resources checked", week.stats.resourcesChecked],
      ["Games played", week.stats.gamesPlayed],
      ["Words defined", week.stats.wordsDefined],
    ],
  ] as const;

  return (
    <div className={`${styles.ink} flex h-full flex-col gap-5 text-[#3f352f]`}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:gap-6">
        {columns.map((column, index) => (
          <dl className={`space-y-2.5 ${index === 1 ? "sm:order-3" : ""}`} key={column[0][0]}>
            {column.map(([label, value]) => (
              <div className="flex items-baseline justify-between gap-4" key={label}>
                <dt className="text-base sm:text-lg">{label}:</dt>
                <dd className="font-serif-display text-2xl tabular-nums">
                  {value ?? <span aria-label="Not available right now">–</span>}
                </dd>
              </div>
            ))}
          </dl>
        ))}
        <span
          aria-hidden="true"
          className="hidden border-l-2 border-[#3f352f] sm:order-2 sm:block"
        />
      </div>
      <span aria-hidden="true" className={styles.wavyLine} />
      <ol aria-label="Learning days this week" className="grid grid-cols-7 gap-1 sm:gap-3">
        {week.days.map((day) => (
          <li
            aria-label={`${day.label.replace(".", "")}: ${stateLabels[day.state]}`}
            className={`${styles.weekDay} ${day.state === "today" ? styles.weekToday : ""}`}
            key={day.date}
          >
            <span className={styles.weekIcon}>
              <DayIcon state={day.state} />
            </span>
            <span aria-hidden="true" className={styles.weekLabel}>
              {day.label}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
