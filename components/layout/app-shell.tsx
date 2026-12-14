import { Suspense, type ReactNode } from "react";

import { AppHeader } from "@/components/layout/app-header";
import { BottomNavigation } from "@/components/layout/bottom-navigation";
import { OfflineStatus } from "@/components/layout/offline-status";
import { PageContainer } from "@/components/layout/page-container";
import { RouteMotion } from "@/components/motion/route-motion";
import { AiTutorDrawer } from "@/features/ai/components/ai-tutor-drawer";
import { FloatingAiTutorTrigger } from "@/features/ai/components/ai-tutor-trigger";
import { DefinitionReadTracker } from "@/features/journeys/components/definition-read-tracker";
import { LearningTimeTracker } from "@/features/journeys/components/learning-time-tracker";
import { type ApplicationRoute } from "@/lib/routes";
import type { ProfileSettings } from "@/features/profile/types/profile-settings";
import { cn } from "@/lib/utils";

function AppShell({
  children,
  preferences,
  routes,
}: {
  children: ReactNode;
  preferences?: ProfileSettings;
  routes?: readonly ApplicationRoute[] | undefined;
}) {
  return (
    <div
      className="flex min-h-dvh flex-col bg-background"
      data-reduced-motion={preferences?.reducedMotion}
      data-text-scale={preferences?.preferredTextScale}
    >
      <a
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-[9px] bg-primary px-4 py-3 font-semibold text-primary-foreground shadow-modal transition-transform focus:translate-y-0"
        href="#main-content"
      >
        Skip to main content
      </a>
      {routes ? <AppHeader preferences={preferences} routes={routes} /> : <AppHeader />}
      <OfflineStatus />
      <PageContainer
        className={cn("flex-1", routes && "shell-mobile-offset")}
        id="main-content"
        tabIndex={-1}
      >
        <RouteMotion>{children}</RouteMotion>
      </PageContainer>
      {routes ? <BottomNavigation preferences={preferences} routes={routes} /> : null}
      {routes ? <FloatingAiTutorTrigger /> : null}
      {routes ? <LearningTimeTracker /> : null}
      {routes ? <DefinitionReadTracker /> : null}
      {routes ? (
        <Suspense fallback={null}>
          <AiTutorDrawer preferences={preferences} />
        </Suspense>
      ) : null}
    </div>
  );
}

export { AppShell };
