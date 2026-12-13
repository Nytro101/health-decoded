import type { StoryPreviewStatus } from "@/features/stories/types/interactive-story";

type StoryStatusSummary = Record<string, { status: StoryPreviewStatus } | undefined>;

/**
 * Stories unlock in order: the first is always open, and each later story opens once the
 * one before it is finished. A story the reader has already started or finished stays
 * open, so earlier progress is never taken away.
 */
export function getUnlockedStorySlugs(
  orderedSlugs: readonly string[],
  progressByStory: StoryStatusSummary,
): Set<string> {
  const unlocked = new Set<string>();
  orderedSlugs.forEach((slug, index) => {
    const status = progressByStory[slug]?.status ?? "not-started";
    const previous = index === 0 ? undefined : orderedSlugs[index - 1];
    const previousFinished =
      previous === undefined || progressByStory[previous]?.status === "completed";
    if (previousFinished || status !== "not-started") unlocked.add(slug);
  });
  return unlocked;
}
