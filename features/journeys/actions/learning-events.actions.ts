"use server";

import { getAuthenticatedUser } from "@/features/auth/services/auth.server";
import { definitionTermKey } from "@/features/journeys/lib/definition-term-key";
import { recordLearningEvent } from "@/features/journeys/services/learning-events.server";

/** Called when a learner has had a definition on screen long enough to read it. */
export async function recordWordDefinedAction(input: unknown) {
  if (typeof input !== "string" || input.length === 0 || input.length > 120) return;
  const key = definitionTermKey(input);
  if (!key) return;
  const user = await getAuthenticatedUser();
  if (!user.ok) return;
  await recordLearningEvent("word_defined", key);
}
