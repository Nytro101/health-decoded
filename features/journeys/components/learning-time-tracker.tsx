"use client";

import { useEffect } from "react";

import { recordLearningTimeAction } from "@/features/journeys/actions/learning-time.actions";

const tickMs = 5_000;
const flushEverySeconds = 60;
/** Time only counts while someone has touched the page recently, not while it sits idle. */
const idleAfterMs = 120_000;

/**
 * Measures real time spent in the app: the tab must be visible and the learner must have
 * scrolled, typed, tapped or moved the pointer in the last two minutes.
 */
export function LearningTimeTracker() {
  useEffect(() => {
    let lastInteraction = Date.now();
    let pendingSeconds = 0;

    const markActive = () => {
      lastInteraction = Date.now();
    };
    const flush = () => {
      const seconds = Math.min(Math.round(pendingSeconds), 120);
      pendingSeconds = 0;
      if (seconds >= 1) void recordLearningTimeAction(seconds);
    };
    const tick = () => {
      const visible = document.visibilityState === "visible";
      const recentlyActive = Date.now() - lastInteraction < idleAfterMs;
      if (visible && recentlyActive) pendingSeconds += tickMs / 1000;
      if (pendingSeconds >= flushEverySeconds) flush();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") flush();
      else markActive();
    };

    const activityEvents = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"];
    for (const name of activityEvents) {
      window.addEventListener(name, markActive, { passive: true, capture: true });
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", flush);
    const timer = window.setInterval(tick, tickMs);

    return () => {
      flush();
      window.clearInterval(timer);
      for (const name of activityEvents) {
        window.removeEventListener(name, markActive, { capture: true });
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", flush);
    };
  }, []);

  return null;
}
