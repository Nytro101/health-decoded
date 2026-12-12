import { unstable_noStore as noStore } from "next/cache";
import { NextResponse } from "next/server";

import { getAuthenticatedUser } from "@/features/auth/services/auth.server";
import { getProgressData } from "@/features/progress/services/progress.server";
import { toProgressSummary } from "@/lib/sidebar-navigation";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  noStore();
  const user = await getAuthenticatedUser();
  if (!user.ok) {
    return NextResponse.json(
      { error: "unavailable" },
      { headers, status: user.error.code === "authorization" ? 401 : 503 },
    );
  }

  const progress = await getProgressData();
  if (!progress.ok) {
    return NextResponse.json({ error: "unavailable" }, { headers, status: 503 });
  }

  return NextResponse.json(toProgressSummary(progress.data), { headers });
}
