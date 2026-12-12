export const SIDEBAR_CLOSED_KEY = "hd.sidebar.closed";

/** Individual lessons and stories are immersive: no logo, menu button or sidebar. */
export function isChromelessPath(pathname: string) {
  return /^\/lessons\/[^/]+/.test(pathname) || /^\/stories\/[^/]+/.test(pathname);
}

/** The sidebar opens on every launch unless it was closed manually this session. */
export function initialSidebarOpen(stored: string | null) {
  return stored !== "1";
}

export type ProgressSummary = { percentage: number; completed: number; total: number };

export function toProgressSummary(viewModel: {
  percentage: number;
  completedLessons: number;
  totalLessons: number;
}): ProgressSummary {
  const raw = Number.isFinite(viewModel.percentage) ? viewModel.percentage : 0;
  return {
    percentage: Math.min(100, Math.max(0, Math.round(raw))),
    completed: viewModel.completedLessons,
    total: viewModel.totalLessons,
  };
}
