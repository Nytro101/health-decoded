import styles from "@/features/journeys/components/journey-sketch.module.css";
import type { WeekDay } from "@/features/journeys/lib/learning-week";
import type { JourneyWeek } from "@/features/journeys/types/journey-week";
import {
  StreakFlame,
  flameInnerPath,
  flameOuterPath,
} from "@/features/streaks/components/streak-flame";

const stateLabels: Record<WeekDay["state"], string> = {
  learned: "learned",
  missed: "no learning",
  today: "today, not yet",
  upcoming: "still ahead",
};

const outlineColours = {
  today: {
    outerFill: "#fbe3d2",
    outerStroke: "#e0682f",
    innerFill: "#fff3dc",
    innerStroke: "#f0a15a",
  },
  upcoming: {
    outerFill: "#efe5d7",
    outerStroke: "#b5a594",
    innerFill: "#f7f0e6",
    innerStroke: "#cbbfb1",
  },
} as const;

function DayIcon({ state }: { state: WeekDay["state"] }) {
  if (state === "learned") return <StreakFlame active />;
  if (state === "missed") {
    return (
      <svg aria-hidden="true" fill="none" viewBox="0 0 56 64">
        <path
          d={flameOuterPath}
          stroke="#c4b6a6"
          strokeDasharray="4 4"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <path
          d="M17 26L39 50M39 26L17 50"
          stroke="#6b5d52"
          strokeLinecap="round"
          strokeWidth="3.2"
        />
      </svg>
    );
  }
  const colours = outlineColours[state];
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 56 64">
      <path
        d={flameOuterPath}
        fill={colours.outerFill}
        stroke={colours.outerStroke}
        strokeLinejoin="round"
        strokeWidth="2.2"
      />
      <path
        d={flameInnerPath}
        fill={colours.innerFill}
        stroke={colours.innerStroke}
        strokeLinejoin="round"
        strokeWidth="1.5"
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
