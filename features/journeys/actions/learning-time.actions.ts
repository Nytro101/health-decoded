"use server";

import { getAuthenticatedUser } from "@/features/auth/services/auth.server";
import { getServerDatabaseClient } from "@/lib/database/server";
import { settleOptional } from "@/lib/reliability/dependency-boundary";

/** Records one capped slice of active time; the database refuses more than has really passed. */
export async function recordLearningTimeAction(input: unknown) {
  if (!Number.isInteger(input) || Number(input) < 1 || Number(input) > 120) return;
  const user = await getAuthenticatedUser();
  if (!user.ok) return;
  await settleOptional(async () => {
    const database = await getServerDatabaseClient();
    await database.rpc("record_learning_time", { p_seconds: Number(input) });
  }, undefined);
}
