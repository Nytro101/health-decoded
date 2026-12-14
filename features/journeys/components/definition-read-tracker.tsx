"use client";

import { useEffect } from "react";

import { recordWordDefinedAction } from "@/features/journeys/actions/learning-events.actions";

/** A definition counts as read once most of it has stayed on screen this long. */
const dwellMs = 2_500;
const visibleRatio = 0.6;

/**
 * Counts "words defined" from definitions the learner actually reads. Any element marked
 * `data-definition-term` (glossary entries, lesson glossaries) is watched; a term is sent once per
 * page visit after it has been mostly visible for a few seconds while the tab is in front.
 */
export function DefinitionReadTracker() {
  useEffect(() => {
    const sent = new Set<string>();
    const timers = new Map<Element, number>();
    const watched = new WeakSet<Element>();

    const clear = (element: Element) => {
      const timer = timers.get(element);
      if (timer !== undefined) window.clearTimeout(timer);
      timers.delete(element);
    };

    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const term = entry.target.getAttribute("data-definition-term");
          if (!term || sent.has(term)) continue;
          const readable =
            entry.isIntersecting &&
            (entry.intersectionRatio >= visibleRatio ||
              entry.intersectionRect.height >= window.innerHeight * visibleRatio);
          if (!readable) {
            clear(entry.target);
            continue;
          }
          if (timers.has(entry.target)) continue;
          timers.set(
            entry.target,
            window.setTimeout(() => {
              timers.delete(entry.target);
              if (document.visibilityState !== "visible" || sent.has(term)) return;
              sent.add(term);
              void recordWordDefinedAction(term);
            }, dwellMs),
          );
        }
      },
      { threshold: [0, visibleRatio, 1] },
    );

    const watch = (root: ParentNode) => {
      for (const element of root.querySelectorAll("[data-definition-term]")) {
        if (watched.has(element)) continue;
        watched.add(element);
        intersection.observe(element);
      }
    };
    watch(document);

    // Lesson glossaries open in dialogs, so keep watching for definitions added later.
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.hasAttribute("data-definition-term") && !watched.has(node)) {
            watched.add(node);
            intersection.observe(node);
          }
          watch(node);
        }
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      intersection.disconnect();
      for (const timer of timers.values()) window.clearTimeout(timer);
    };
  }, []);

  return null;
}
