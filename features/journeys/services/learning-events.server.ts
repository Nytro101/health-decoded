import "server-only";

import { getServerDatabaseClient } from "@/lib/database/server";
import { createServerLogger } from "@/lib/logging/server";
import { settleOptional } from "@/lib/reliability/dependency-boundary";

const logger = createServerLogger();

export type LearningEventType = "word_defined" | "game_played" | "question_asked";

const itemKeyPattern = /^[a-z0-9][a-z0-9:-]{0,79}$/;

/**
 * Records one countable moment for the Journey "This week" panel. Only the event type and a
 * public content key (a glossary term or game name) are stored, never anything the learner typed.
 * Failures are logged and swallowed: counting must never break the feature being counted.
 */
export async function recordLearningEvent(type: LearningEventType, itemKey?: string) {
  if (type === "question_asked" ? itemKey !== undefined : !itemKey || !itemKeyPattern.test(itemKey))
    return;
  await settleOptional(
    async () => {
      const database = await getServerDatabaseClient();
      const { error } = await database.rpc(
        "record_learning_event",
        itemKey ? { p_event_type: type, p_item_key: itemKey } : { p_event_type: type },
      );
      if (error)
        logger.error("learning_events.record_failed", { event_type: type, error_code: error.code });
    },
    undefined,
    () => logger.error("learning_events.record_rejected", { event_type: type }),
  );
}
