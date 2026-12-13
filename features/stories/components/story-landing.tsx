"use client";

import { ArrowRight, BookOpen, Check, Clock3, Lock, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState } from "react";

import { StoryJourneyPath } from "@/features/stories/components/story-journey-path";
import { ashaRiceOnTheTableStory } from "@/features/stories/content/asha-rice-on-the-table";
import { devonNumberScreenStory } from "@/features/stories/content/devon-number-screen";
import { marcusParkingLotStory } from "@/features/stories/content/marcus-parking-lot";
import { noraPrescriptionBagStory } from "@/features/stories/content/nora-prescription-bag";
import {
  getStoryPreviewStatus,
  getStoryStorageKey,
  parseStoryProgress,
} from "@/features/stories/lib/story-progress";
import { getRecommendedStorySlug } from "@/features/stories/lib/story-recommendation";
import { getUnlockedStorySlugs } from "@/features/stories/lib/story-unlocks";
import type {
  InteractiveStory,
  StoryPreviewStatus,
} from "@/features/stories/types/interactive-story";
import { safeGetLocalStorage } from "@/lib/storage/safe-local-storage";

import styles from "./story-landing.module.css";

const stories = [
  marcusParkingLotStory,
  ashaRiceOnTheTableStory,
  noraPrescriptionBagStory,
  devonNumberScreenStory,
] as const;

const actionByStatus: Record<StoryPreviewStatus, string> = {
  "not-started": "Start",
  "in-progress": "Continue",
  completed: "Read again",
};

const illustrationByStorySlug: Record<string, { height: number; src: string; width: number }> = {
  "marcus-parking-lot": {
    height: 1024,
    src: "/stories/landing/marcus-parking-lot-illustration.png",
    width: 1536,
  },
  "asha-rice-on-the-table": {
    height: 1024,
    src: "/stories/landing/asha-sunday-dinner-illustration.webp",
    width: 1536,
  },
  "nora-prescription-bag": {
    height: 1568,
    src: "/stories/landing/nora-prescription-bag-illustration.webp",
    width: 1003,
  },
  "devon-number-screen": {
    height: 1071,
    src: "/stories/landing/devon-number-screen-illustration.png",
    width: 1469,
  },
};

/** A hand-drawn cloud; its lowest point (300, 289) is where the synapse wire hangs. */
const CLOUD_PATH =
  "M112 252C58 254 26 214 44 180 18 158 26 106 72 100 70 54 122 28 166 50 190 14 252 4 290 36 322 4 392 6 416 46 458 24 522 40 526 92 576 102 590 152 560 182 582 222 544 264 494 256 470 286 410 290 380 270 352 292 250 292 220 270 190 290 130 286 112 252Z";

type PreviewState = {
  status: StoryPreviewStatus;
  scene: number;
  lastOpenedAt: number | null;
};

const defaultPreviewState: PreviewState = {
  status: "not-started",
  scene: 1,
  lastOpenedAt: null,
};

function loadPreviewState(slug: string): PreviewState {
  const progress = parseStoryProgress(safeGetLocalStorage(getStoryStorageKey(slug)));
  return {
    status: getStoryPreviewStatus(progress),
    scene: progress.currentScene + 1,
    lastOpenedAt: progress.lastOpenedAt,
  };
}

function StoryStatus({ progress, story }: { progress: PreviewState; story: InteractiveStory }) {
  if (progress.status === "completed") {
    return (
      <span className={styles.completedStatus}>
        <Check aria-hidden="true" size={16} />
        Completed
      </span>
    );
  }

  if (progress.status === "in-progress") {
    return (
      <span>
        Part {progress.scene} of {story.readerPartCount ?? story.scenes.length}
      </span>
    );
  }

  return <span>New</span>;
}

function StoryBulb() {
  return (
    <svg aria-hidden="true" className={styles.bulbIcon} focusable="false" viewBox="-14 -14 68 80">
      <g className={styles.bulbRays}>
        <path d="M20 -11v7M-6 19h-7M46 19h7M1.6 0.6l-5-5M38.4 0.6l5-5M2 35l-5 4.5M38 35l5 4.5" />
      </g>
      <path
        className={styles.bulbGlass}
        d="M20 3C10.6 3 4 10 4 19c0 6.3 3.3 10.4 6.4 13.7 2 2.1 3.1 4.3 3.4 7.3h12.4c.3-3 1.4-5.2 3.4-7.3C32.7 29.4 36 25.3 36 19 36 10 29.4 3 20 3Z"
      />
      <path className={styles.bulbFilament} d="M16 40v-8l2.2-5.5 1.8 3.5 1.8-3.5L24 32v8" />
      <path
        className={styles.bulbBase}
        d="M13.5 41h13v4h-13zM14 45h12v4H14zM16.5 49h7l-1.4 4h-4.2z"
      />
      <path className={styles.bulbLead} d="M20 53v13" />
    </svg>
  );
}

function StoryPreview({
  locked,
  lockedBehind,
  progress,
  story,
  variant,
}: {
  locked: boolean;
  lockedBehind: string | undefined;
  progress: PreviewState;
  story: InteractiveStory;
  variant: "featured" | "row" | "row-reverse";
}) {
  const timeLabel = (story.estimatedTimeLabel ?? "5 to 7 minutes")
    .replace(/^About /, "")
    .replace(" minutes", " min");
  const lessonLabel = story.relatedLessonLabel ?? "Lesson 1";
  const action = actionByStatus[progress.status];
  const storyHref =
    progress.status === "in-progress" ? `/stories/${story.slug}` : `/stories/${story.slug}?begin=1`;
  const illustration = illustrationByStorySlug[story.slug];

  return (
    <article
      className={`${styles.preview} ${styles[variant]}`}
      data-circuit-row
      data-locked={locked ? "true" : undefined}
      data-side={variant === "row" ? "left" : "right"}
      data-story={story.slug}
      data-theme={story.visualTheme}
      id={`story-${story.slug}`}
    >
      <div className={styles.illustration}>
        <div className={styles.tv}>
          <span aria-hidden="true" className={`${styles.tvHum} ${styles.tvHumLeft}`} />
          <span aria-hidden="true" className={`${styles.tvHum} ${styles.tvHumRight}`} />
          <div className={styles.tvScreen}>
            <div className={styles.tvPicture}>
              {illustration ? (
                <Image
                  alt=""
                  aria-hidden="true"
                  className={styles.storyImage}
                  height={illustration.height}
                  sizes="(max-width: 960px) 90vw, 34vw"
                  src={illustration.src}
                  width={illustration.width}
                />
              ) : null}
            </div>
            <span aria-hidden="true" className={styles.tvFlash} />
            {locked ? (
              <span aria-hidden="true" className={styles.tvLock}>
                <Lock size={28} strokeWidth={1.8} />
              </span>
            ) : null}
            <span aria-hidden="true" className={styles.tvGlass} />
          </div>
          <span aria-hidden="true" className={styles.tvLed} />
        </div>
      </div>

      <div className={styles.previewBody}>
        <div className={styles.previewMain}>
          <p className={styles.topic}>{story.topic}</p>
          <h3>{story.title}</h3>
        </div>

        <div className={styles.previewDetails}>
          <p className={styles.previewIntroduction}>{story.introduction}</p>
          <div className={styles.metadata}>
            <span>
              <Clock3 aria-hidden="true" size={16} />
              {timeLabel}
            </span>
            <span>
              <BookOpen aria-hidden="true" size={16} />
              {lessonLabel}
            </span>
            {locked ? (
              <span className={styles.lockedStatus}>
                <Lock aria-hidden="true" size={14} />
                Locked
              </span>
            ) : (
              <StoryStatus progress={progress} story={story} />
            )}
          </div>
        </div>

        {locked ? (
          <p className={styles.lockedNote}>
            <Lock aria-hidden="true" size={16} />
            Finish {lockedBehind ? `“${lockedBehind}”` : "the story before"} to unlock
          </p>
        ) : (
          <Link
            aria-label={`${action}: ${story.title}`}
            className={styles.storyAction}
            href={storyHref}
          >
            {action}
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        )}
      </div>

      <span aria-hidden="true" className={styles.bulb} data-circuit-bulb>
        <StoryBulb />
      </span>
    </article>
  );
}

type FinderEntry = {
  locked: boolean;
  number: number;
  progress: PreviewState;
  story: InteractiveStory;
};

function jumpToStory(slug: string) {
  const target = document.getElementById(`story-${slug}`);
  if (!target) return;
  const reduceMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    target.closest('[data-reduced-motion="true"]') !== null;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  target.removeAttribute("data-flash");
  // Restart the highlight so it plays on every jump.
  void target.offsetWidth;
  target.setAttribute("data-flash", "true");
  window.setTimeout(() => target.removeAttribute("data-flash"), 1600);
}

function StoryFinder({
  entries,
  nextUp,
}: {
  entries: FinderEntry[];
  nextUp: { inProgress: boolean; story: InteractiveStory } | undefined;
}) {
  const [query, setQuery] = useState("");
  // Only used where the finder is folded into a button (narrower screens).
  const [open, setOpen] = useState(false);
  const inputId = useId();
  const panelId = useId();
  const needle = query.trim().toLowerCase();
  const matches = needle
    ? entries.filter(({ story }) =>
        [story.title, story.topic, story.introduction, story.relatedLessonLabel ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      )
    : entries;
  const finished = entries.filter((entry) => entry.progress.status === "completed").length;
  const jump = (slug: string) => {
    setOpen(false);
    jumpToStory(slug);
  };

  return (
    <aside
      aria-label="Find a story"
      className={styles.finder}
      data-open={open ? "true" : "false"}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        aria-controls={panelId}
        aria-expanded={open}
        className={styles.finderLauncher}
        onClick={() => setOpen((current) => !current)}
        type="button"
      >
        {open ? <X aria-hidden="true" size={16} /> : <Search aria-hidden="true" size={16} />}
        <span>{open ? "Close" : "Find a story"}</span>
      </button>

      <div className={styles.finderPanel} id={panelId}>
        <label className={styles.finderLabel} htmlFor={inputId}>
          Find a story
        </label>
        <div className={styles.finderSearch}>
          <Search aria-hidden="true" size={16} />
          <input
            autoComplete="off"
            id={inputId}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search stories"
            type="search"
            value={query}
          />
        </div>

        {nextUp && !needle ? (
          <button
            className={styles.finderNext}
            onClick={() => jump(nextUp.story.slug)}
            type="button"
          >
            <span>{nextUp.inProgress ? "Continue" : "Up next"}</span>
            <strong className={styles.finderNextTitle}>{nextUp.story.title}</strong>
            <ArrowRight aria-hidden="true" size={15} />
          </button>
        ) : null}

        <ol className={styles.finderList}>
          {matches.map(({ locked, number, progress, story }) => (
            <li key={story.slug}>
              <button
                className={styles.finderItem}
                data-locked={locked ? "true" : undefined}
                onClick={() => jump(story.slug)}
                type="button"
              >
                <span className={styles.finderNumber}>{String(number).padStart(2, "0")}</span>
                <span className={styles.finderText}>
                  <span className={styles.finderTitle}>{story.title}</span>
                  <span className={styles.finderTopic}>{story.topic}</span>
                </span>
                <span className={styles.finderState}>
                  {locked ? (
                    <Lock aria-label="Locked" size={14} />
                  ) : progress.status === "completed" ? (
                    <Check aria-label="Finished" size={15} />
                  ) : progress.status === "in-progress" ? (
                    <span aria-label="In progress" className={styles.finderDot} />
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ol>
        {matches.length === 0 ? (
          <p className={styles.finderEmpty}>No stories match “{query.trim()}”.</p>
        ) : null}

        <p className={styles.finderProgress}>
          <span>
            {finished} of {entries.length} finished
          </span>
          <span aria-hidden="true" className={styles.finderMeter}>
            <span style={{ width: `${(finished / entries.length) * 100}%` }} />
          </span>
        </p>
      </div>
    </aside>
  );
}

export function StoryLanding() {
  const [progressByStory, setProgressByStory] = useState<Record<string, PreviewState>>({
    [marcusParkingLotStory.slug]: defaultPreviewState,
    [ashaRiceOnTheTableStory.slug]: defaultPreviewState,
    [noraPrescriptionBagStory.slug]: defaultPreviewState,
    [devonNumberScreenStory.slug]: defaultPreviewState,
  });

  useEffect(() => {
    try {
      setProgressByStory({
        [marcusParkingLotStory.slug]: loadPreviewState(marcusParkingLotStory.slug),
        [ashaRiceOnTheTableStory.slug]: loadPreviewState(ashaRiceOnTheTableStory.slug),
        [noraPrescriptionBagStory.slug]: loadPreviewState(noraPrescriptionBagStory.slug),
        [devonNumberScreenStory.slug]: loadPreviewState(devonNumberScreenStory.slug),
      });
    } catch {
      // All stories remain available even if browser storage is blocked.
    }
  }, []);

  // Stories follow one path in a fixed order; each unlocks once the one before is finished.
  const storySlugs = stories.map((story) => story.slug);
  const unlockedSlugs = getUnlockedStorySlugs(storySlugs, progressByStory);
  const isLocked = (slug: string) => !unlockedSlugs.has(slug);
  const recommendedSlug = getRecommendedStorySlug(
    storySlugs.filter((slug) => unlockedSlugs.has(slug)),
    progressByStory,
  );
  const recommendedStory = stories.find((story) => story.slug === recommendedSlug);
  const recommendedProgress = recommendedSlug
    ? (progressByStory[recommendedSlug] ?? defaultPreviewState)
    : undefined;
  const firstStory = stories[0];
  const firstProgress = progressByStory[firstStory.slug] ?? defaultPreviewState;
  const remainingStories = stories.slice(1);
  const previousTitle = (slug: string) => stories[storySlugs.indexOf(slug) - 1]?.title;
  const finderEntries: FinderEntry[] = stories.map((story, index) => ({
    locked: isLocked(story.slug),
    number: index + 1,
    progress: progressByStory[story.slug] ?? defaultPreviewState,
    story,
  }));
  const layoutKey = storySlugs.map((slug) => `${slug}:${isLocked(slug) ? 1 : 0}`).join("|");

  return (
    <main className={styles.page}>
      <StoryFinder
        entries={finderEntries}
        nextUp={
          recommendedStory && recommendedProgress
            ? { inProgress: recommendedProgress.status === "in-progress", story: recommendedStory }
            : undefined
        }
      />
      <div className={styles.journey}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Illustrated stories</p>
          <div className={styles.sign}>
            <svg
              aria-hidden="true"
              className={styles.signCloud}
              focusable="false"
              preserveAspectRatio="none"
              viewBox="0 0 600 300"
            >
              <path className={styles.signCloudFill} d={CLOUD_PATH} />
              <path
                className={styles.signCloudStitch}
                d={CLOUD_PATH}
                transform="translate(30 15) scale(0.9)"
              />
              <path className={styles.signCurrentSlow} d={CLOUD_PATH} pathLength="100" />
            </svg>
            <h1 className={styles.signTitle}>Stories</h1>
            <svg
              aria-hidden="true"
              className={styles.signFlourish}
              focusable="false"
              viewBox="0 0 220 18"
            >
              <path d="M4 11c22-8 40-8 58 0s38 8 56 0 38-8 56 0 30 6 42 1" />
            </svg>
            <p className={styles.signTagline}>Real-life moments with Type 2 diabetes.</p>
            <span aria-hidden="true" className={styles.signTerminal} />
          </div>
          <span aria-hidden="true" className={styles.synapse} data-circuit-synapse>
            <span className={styles.synapseStem} />
            <span className={styles.synapseNode} data-circuit-synapse-node />
          </span>
        </header>

        <StoryJourneyPath
          className={styles.journeyPath}
          layoutKey={layoutKey}
          markerClassName={styles.journeyMarker}
        />

        <section
          aria-labelledby="recommended-story-heading"
          className={styles.featuredSection}
          id="recommended-story"
        >
          <h2 className={styles.visuallyHidden} id="recommended-story-heading">
            First story
          </h2>
          <StoryPreview
            locked={false}
            lockedBehind={undefined}
            progress={firstProgress}
            story={firstStory}
            variant="featured"
          />
        </section>

        <section aria-labelledby="more-stories-heading" className={styles.moreStories}>
          <h2 className={styles.visuallyHidden} id="more-stories-heading">
            More stories
          </h2>
          <div className={styles.storyRows}>
            {remainingStories.map((story, index) => (
              <div id={`${story.slug}-story`} key={story.slug}>
                <StoryPreview
                  locked={isLocked(story.slug)}
                  lockedBehind={previousTitle(story.slug)}
                  progress={progressByStory[story.slug] ?? defaultPreviewState}
                  story={story}
                  variant={index % 2 === 0 ? "row" : "row-reverse"}
                />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
