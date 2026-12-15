import type { StoryPreviewStatus } from "@/features/stories/types/interactive-story";

type StoryStatusSummary = Record<
  string,
  { completionDate?: string | null | undefined; status: StoryPreviewStatus } | undefined
>;

export type StoryUnlock =
  | { state: "open" }
  /** The story before it is not finished yet. */
  | { state: "locked" }
  /** The story before it is finished; this one opens at `opensAt`. */
  | { opensAt: Date; state: "waiting" };

/** The start of the next local day after `date`. */
function nextLocalDay(date: Date) {
  const next = new Date(date);
  next.setHours(24, 0, 0, 0);
  return next;
}

/**
 * Stories unlock in order, one a day: the first is always open, and each later story opens
 * on the day after the one before it was finished, so they cannot all be opened in one
 * sitting. A story the reader has already started or finished stays open, so earlier
 * progress is never taken away.
 */
export function getStoryUnlocks(
  orderedSlugs: readonly string[],
  progressByStory: StoryStatusSummary,
  now: Date = new Date(),
): Map<string, StoryUnlock> {
  const unlocks = new Map<string, StoryUnlock>();
  orderedSlugs.forEach((slug, index) => {
    const status = progressByStory[slug]?.status ?? "not-started";
    if (index === 0 || status !== "not-started") {
      unlocks.set(slug, { state: "open" });
      return;
    }
    const previous = progressByStory[orderedSlugs[index - 1]!];
    if (previous?.status !== "completed") {
      unlocks.set(slug, { state: "locked" });
      return;
    }
    const finishedAt = previous.completionDate ? new Date(previous.completionDate) : undefined;
    // Without a valid finish date (older saved progress) the next story simply opens.
    if (!finishedAt || Number.isNaN(finishedAt.getTime())) {
      unlocks.set(slug, { state: "open" });
      return;
    }
    const opensAt = nextLocalDay(finishedAt);
    unlocks.set(slug, now >= opensAt ? { state: "open" } : { opensAt, state: "waiting" });
  });
  return unlocks;
}

export function getUnlockedStorySlugs(
  orderedSlugs: readonly string[],
  progressByStory: StoryStatusSummary,
  now: Date = new Date(),
): Set<string> {
  const unlocks = getStoryUnlocks(orderedSlugs, progressByStory, now);
  return new Set(orderedSlugs.filter((slug) => unlocks.get(slug)?.state === "open"));
}
