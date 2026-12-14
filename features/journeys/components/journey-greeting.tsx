import styles from "@/features/journeys/components/journey-sketch.module.css";

type JourneyGreetingProps = {
  completedLessons: number;
  currentLessonStatus: "not_started" | "in_progress" | "completed" | undefined;
  displayName: string | null;
  firstVisit?: boolean;
  journeyComplete?: boolean;
  totalLessons: number;
};

export function JourneyGreeting({
  completedLessons,
  currentLessonStatus,
  displayName,
  firstVisit = false,
  journeyComplete = false,
  totalLessons,
}: JourneyGreetingProps) {
  const name = displayName?.trim() || "there";
  const title = firstVisit ? `Welcome, ${name}` : `Welcome back, ${name}`;
  const message = firstVisit
    ? "Your first lesson is ready. Most lessons take about eight minutes, and your place is saved automatically."
    : journeyComplete
      ? `You completed all ${totalLessons} lessons in the Foundation phase. You can now revisit any lesson or use the practice tools.`
      : currentLessonStatus === "in_progress"
        ? "Your place is saved. Continue from where you stopped."
        : completedLessons > 0
          ? `You’ve completed ${completedLessons} ${completedLessons === 1 ? "lesson" : "lessons"}. Your next lesson is ready.`
          : "Your first lesson is ready. There is no deadline.";

  return (
    <header className={`${styles.ink} motion-cascade space-y-6`}>
      <p className="sr-only">Today&apos;s Journey</p>
      <h1
        className={`${styles.greetingTitle} break-words font-serif-display text-[length:var(--text-page-title)] font-normal leading-[1.02] text-balance text-[#3f352f]`}
      >
        {title}
      </h1>
      <div>
        <p
          className={`${styles.savedNote} max-w-3xl text-pretty text-lg leading-7 text-[#3f352f]/80`}
        >
          {message}
        </p>
      </div>
    </header>
  );
}
