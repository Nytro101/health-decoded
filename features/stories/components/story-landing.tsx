"use client";

import { ArrowRight, BookOpen, Check, Clock3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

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
import {
  getRecommendedStorySlug,
  prioritizeStorySlugs,
} from "@/features/stories/lib/story-recommendation";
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

/** A wide, many-bumped cloud. Its lowest crease (380, 238) is where the synapse wire hangs. */
const CLOUD_PATH =
  "M380 238C377 261 305 257 304 234C298 264 231 254 234 224C227 242 172 227 176 208C163 231 123 211 134 187C110 208 89 185 113 163C91 162 91 138 113 137C92 118 112 95 134 113C125 91 164 71 176 92C169 62 224 46 234 76C233 55 299 45 304 66C305 38 377 35 380 62C383 37 455 40 456 66C462 36 529 46 526 76C533 55 589 71 584 92C598 67 638 87 626 113C644 98 665 121 647 137C679 138 679 162 647 163C662 177 642 200 626 187C637 212 598 232 584 208C589 230 534 246 526 224C529 255 462 265 456 234C455 260 383 263 380 238Z";

const DOODLE_SHAPES = {
  Heart:
    "M7 13 1.5 7.2C-1.6 4 .6-.8 4.4.4 5.8.8 6.6 2 7 3c.4-1 1.2-2.2 2.6-2.6 3.8-1.2 6 3.6 2.9 6.8Z",
  Curl: "M0 10c2-7 9-9 10-4s-7 6-6 0 8-8 11-3 0 8-3 5",
  Flick: "M0 8c6-6 14-8 24-6",
  Sparkle: "M8 0v16M0 8h16M3 3l10 10M13 3 3 13",
} as const;

/** Pencil doodles scattered around the cloud, after the hand-drawn sketch. */
const SIGN_DOODLES: Array<{ kind: keyof typeof DOODLE_SHAPES; r?: number; x: number; y: number }> =
  [
    { kind: "Heart", x: -18, y: 150 },
    { kind: "Heart", x: 40, y: 4 },
    { kind: "Heart", x: 712, y: 10 },
    { kind: "Heart", x: 772, y: 150, r: 12 },
    { kind: "Curl", x: 128, y: 0, r: -20 },
    { kind: "Curl", x: 300, y: -22 },
    { kind: "Curl", x: 520, y: -18, r: 10 },
    { kind: "Curl", x: 745, y: 92, r: 20 },
    { kind: "Curl", x: 18, y: 248, r: -30 },
    { kind: "Curl", x: 300, y: 292, r: 160 },
    { kind: "Curl", x: 520, y: 292, r: 200 },
    { kind: "Curl", x: 700, y: 262, r: 30 },
    { kind: "Flick", x: -46, y: 92, r: -10 },
    { kind: "Flick", x: -40, y: 210, r: 20 },
    { kind: "Flick", x: 420, y: -36, r: 70 },
    { kind: "Flick", x: 640, y: -10, r: -25 },
    { kind: "Flick", x: 790, y: 232, r: 30 },
    { kind: "Flick", x: 100, y: 300, r: -40 },
    { kind: "Flick", x: 640, y: 300, r: 35 },
    { kind: "Sparkle", x: 76, y: -34 },
    { kind: "Sparkle", x: 790, y: 52 },
  ];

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
  progress,
  story,
  variant,
}: {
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
      data-side={variant === "row" ? "left" : "right"}
      data-story={story.slug}
      data-theme={story.visualTheme}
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
            <StoryStatus progress={progress} story={story} />
          </div>
        </div>

        <Link
          aria-label={`${action}: ${story.title}`}
          className={styles.storyAction}
          href={storyHref}
        >
          {action}
          <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>

      <span aria-hidden="true" className={styles.bulb} data-circuit-bulb>
        <StoryBulb />
      </span>
    </article>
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

  const storyBySlug = new Map(stories.map((story) => [story.slug, story]));
  const orderedSlugs = prioritizeStorySlugs(
    stories.map((story) => story.slug),
    progressByStory,
  );
  const recommendedSlug = getRecommendedStorySlug(orderedSlugs, progressByStory);
  const recommendedStory = recommendedSlug ? storyBySlug.get(recommendedSlug) : undefined;
  const recommendedProgress = recommendedSlug
    ? (progressByStory[recommendedSlug] ?? defaultPreviewState)
    : undefined;
  const remainingStories = orderedSlugs
    .filter((slug) => slug !== recommendedSlug)
    .map((slug) => storyBySlug.get(slug))
    .filter((story): story is (typeof stories)[number] => story !== undefined);

  return (
    <main className={styles.page}>
      <div className={styles.journey}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Illustrated stories</p>
          <div className={styles.sign}>
            <svg
              aria-hidden="true"
              className={styles.signCloud}
              focusable="false"
              viewBox="-60 -50 880 380"
            >
              <defs>
                <linearGradient id="stories-cloud-fill" x1="0" x2="1" y1="0" y2="1">
                  <stop offset="0%" stopColor="#f3e6d1" />
                  <stop offset="100%" stopColor="#e3e7d8" />
                </linearGradient>
              </defs>
              <g className={styles.signDoodles}>
                {SIGN_DOODLES.map((doodle, index) => (
                  <path
                    className={styles[`doodle${doodle.kind}`]}
                    d={DOODLE_SHAPES[doodle.kind]}
                    key={index}
                    style={{ animationDelay: `${(index % 5) * -1.3}s` }}
                    transform={`translate(${doodle.x} ${doodle.y}) rotate(${doodle.r ?? 0}) scale(1.6)`}
                  />
                ))}
              </g>
              <path className={styles.signCloudFill} d={CLOUD_PATH} />
              <path
                className={styles.signCloudPencil}
                d={CLOUD_PATH}
                transform="translate(2.5 -2)"
              />
              <path
                className={styles.signCloudStitch}
                d={CLOUD_PATH}
                transform="translate(38 15) scale(0.9)"
              />
              <path className={styles.signCurrentSlow} d={CLOUD_PATH} pathLength="100" />
            </svg>
            <h1 className={styles.signTitle}>Stories</h1>
            <p className={styles.signTagline}>Real-life moments with Type 2 diabetes.</p>
            <span aria-hidden="true" className={styles.signTerminal} />
            <span aria-hidden="true" className={styles.synapse} data-circuit-synapse>
              <span className={styles.synapseStem} />
              <span className={styles.synapseNode} data-circuit-synapse-node />
            </span>
          </div>
        </header>

        <StoryJourneyPath
          className={styles.journeyPath}
          layoutKey={orderedSlugs.join("|")}
          markerClassName={styles.journeyMarker}
        />

        {recommendedStory && recommendedProgress ? (
          <section
            aria-labelledby="recommended-story-heading"
            className={styles.featuredSection}
            id="recommended-story"
          >
            <h2 className={styles.visuallyHidden} id="recommended-story-heading">
              {recommendedProgress.status === "in-progress"
                ? "Continue: pick up where you left off"
                : "Recommended: a moment to begin with"}
            </h2>
            <StoryPreview
              progress={recommendedProgress}
              story={recommendedStory}
              variant="featured"
            />
          </section>
        ) : null}

        <section aria-labelledby="more-stories-heading" className={styles.moreStories}>
          <h2 className={styles.visuallyHidden} id="more-stories-heading">
            More stories
          </h2>
          <div className={styles.storyRows}>
            {remainingStories.map((story, index) => (
              <div id={`${story.slug}-story`} key={story.slug}>
                <StoryPreview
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
