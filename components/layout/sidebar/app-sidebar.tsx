"use client";

import { ChevronDown, LogOut } from "lucide-react";
import {
  MenuIcon,
  SearchIcon,
  UserIcon,
  type MenuIconHandle,
  type SearchIconHandle,
  type UserIconHandle,
} from "lucide-animated";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

import { logoutAction } from "@/features/auth/actions/auth.actions";
import type { ProfileSettings } from "@/features/profile/types/profile-settings";
import { SearchCommand } from "@/features/universal-search/components/search-command";
import { isApplicationRouteActive, type ApplicationRoute } from "@/lib/routes";
import {
  SIDEBAR_CLOSED_KEY,
  initialSidebarOpen,
  isChromelessPath,
  type ProgressSummary,
} from "@/lib/sidebar-navigation";
import { cn } from "@/lib/utils";

import styles from "./app-sidebar.module.css";
import {
  FlippingBookIcon,
  JourneyTrailIcon,
  ProgressRingIcon,
  RedrawingBrainIcon,
  ThrobbingHeartIcon,
  useCountUp,
} from "./sidebar-icons";

type AnimatedHandle = { startAnimation: () => void; stopAnimation: () => void };

const DESKTOP_QUERY = "(min-width: 64rem)";

function readClosedFlag() {
  try {
    return window.sessionStorage.getItem(SIDEBAR_CLOSED_KEY);
  } catch {
    return null;
  }
}

function writeClosedFlag(closed: boolean) {
  try {
    if (closed) window.sessionStorage.setItem(SIDEBAR_CLOSED_KEY, "1");
    else window.sessionStorage.removeItem(SIDEBAR_CLOSED_KEY);
  } catch {
    // Storage can be unavailable (private mode); the sidebar still works for this page view.
  }
}

/** Live progress for the sidebar: refreshed on launch, after navigation and on window focus. */
function useLiveProgress(pathname: string, enabled: boolean) {
  const [summary, setSummary] = useState<ProgressSummary | null>(null);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/progress/summary", { cache: "no-store" });
      if (!response.ok) return;
      setSummary((await response.json()) as ProgressSummary);
    } catch {
      // Offline or unavailable: keep the last known value.
    }
  }, []);

  useEffect(() => {
    if (enabled) void refresh();
  }, [enabled, pathname, refresh]);

  useEffect(() => {
    if (!enabled) return;
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [enabled, refresh]);

  return summary;
}

function BrandLogo({ href }: { href: string }) {
  return (
    <Link className={styles.logo} href={href}>
      <span className={styles.logoName}>Health Decoded</span>
      <span className={styles.logoTag}>EDU</span>
    </Link>
  );
}

function SidebarLayout({
  children,
  preferences,
  routes,
}: {
  children: ReactNode;
  preferences?: ProfileSettings | undefined;
  routes?: readonly ApplicationRoute[] | undefined;
}) {
  const pathname = usePathname();
  const chromeless = isChromelessPath(pathname);
  const hasNavigation = Boolean(routes) && !chromeless;
  const [open, setOpen] = useState(true);
  const [ready, setReady] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const menuIconRef = useRef<MenuIconHandle>(null);
  const progress = useLiveProgress(pathname, hasNavigation);
  const reducedMotion = preferences?.reducedMotion === true;

  useEffect(() => {
    setOpen(initialSidebarOpen(readClosedFlag()));
    // Enable slide transitions only after the restored state has painted.
    const frame = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Phones and tablets: the sidebar overlays the page and behaves like a modal dialog.
  const [overlay, setOverlay] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const update = () => setOverlay(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);

  // On phones and tablets the open sidebar covers the page, so it steps aside after navigating.
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (!window.matchMedia(DESKTOP_QUERY).matches) setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (open) setReplayKey((key) => key + 1);
  }, [open]);

  const setOpenManually = useCallback(
    (next: boolean, { restoreFocus = false }: { restoreFocus?: boolean } = {}) => {
      setOpen(next);
      writeClosedFlag(!next);
      if (!next && restoreFocus) window.requestAnimationFrame(() => menuButtonRef.current?.focus());
    },
    [],
  );

  const toggleFromMenu = () => {
    const next = !open;
    setOpenManually(next);
    if (next && overlay) {
      window.requestAnimationFrame(() =>
        sidebarRef.current?.querySelector<HTMLElement>("a[href], button")?.focus(),
      );
    }
  };

  useEffect(() => {
    if (!open || !hasNavigation) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.key !== "Escape") return;
      if (!window.matchMedia(DESKTOP_QUERY).matches) setOpenManually(false, { restoreFocus: true });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hasNavigation, open, setOpenManually]);

  const brandHref = routes?.[0]?.href ?? "/";
  const mainRoutes = routes?.filter((route) => route.icon !== "profile") ?? [];
  const profileRoute = routes?.find((route) => route.icon === "profile");

  return (
    <div
      className={styles.frame}
      data-chromeless={chromeless || undefined}
      data-ready={ready || undefined}
      data-sidebar-open={(hasNavigation && open) || undefined}
    >
      {chromeless ? null : (
        <div className={cn("safe-area-top", styles.brand)}>
          {hasNavigation ? (
            <button
              aria-controls="app-sidebar"
              aria-expanded={open}
              aria-label={open ? "Close navigation" : "Open navigation"}
              className={styles.menuButton}
              ref={menuButtonRef}
              onClick={toggleFromMenu}
              onMouseEnter={() => menuIconRef.current?.startAnimation()}
              onMouseLeave={() => menuIconRef.current?.stopAnimation()}
              type="button"
            >
              <MenuIcon ref={menuIconRef} size={22} />
            </button>
          ) : null}
          <BrandLogo href={brandHref} />
        </div>
      )}

      {hasNavigation ? (
        <>
          <div
            aria-hidden="true"
            className={styles.backdrop}
            onClick={() => setOpenManually(false, { restoreFocus: true })}
          />
          <aside
            aria-label="Health Decoded sections"
            aria-modal={overlay || undefined}
            className={styles.sidebar}
            id="app-sidebar"
            inert={!open}
            ref={sidebarRef}
            role={overlay ? "dialog" : undefined}
          >
            <nav aria-label="Primary navigation" className={styles.nav}>
              <ul className={styles.list}>
                <li>
                  <SearchRow />
                </li>
                {mainRoutes.map((route) => (
                  <li key={route.href}>
                    {route.children?.length ? (
                      <ExpandableRow pathname={pathname} route={route} />
                    ) : route.icon === "progress" ? (
                      <ProgressRow
                        active={isApplicationRouteActive(pathname, route)}
                        reducedMotion={reducedMotion}
                        replayKey={replayKey}
                        route={route}
                        value={progress?.percentage ?? null}
                      />
                    ) : (
                      <NavRow
                        active={isApplicationRouteActive(pathname, route)}
                        href={route.href}
                        icon={iconFor(route)}
                        label={route.label}
                      />
                    )}
                  </li>
                ))}
              </ul>

              <ul className={cn(styles.list, styles.footerList)}>
                {profileRoute ? (
                  <li>
                    <ProfileRow
                      active={isApplicationRouteActive(pathname, profileRoute)}
                      route={profileRoute}
                    />
                  </li>
                ) : null}
                <li>
                  <form action={logoutAction}>
                    <button className={cn(styles.row, styles.logout)} type="submit">
                      <span className={styles.iconSlot}>
                        <LogOut aria-hidden="true" className={styles.logoutIcon} />
                      </span>
                      <span className={styles.label}>Log out</span>
                    </button>
                  </form>
                </li>
              </ul>
            </nav>
          </aside>
        </>
      ) : null}

      <div className={styles.content} inert={(overlay && open) || undefined}>
        {children}
      </div>
    </div>
  );
}

function iconFor(route: ApplicationRoute): ReactNode {
  switch (route.icon) {
    case "journey":
      return <JourneyTrailIcon />;
    case "caregiver":
      return <ThrobbingHeartIcon />;
    case "stories":
      return <FlippingBookIcon />;
    default:
      return null;
  }
}

function NavRow({
  active,
  ariaLabel,
  href,
  icon,
  label,
  onPointerEnter,
  onPointerLeave,
  trailing,
}: {
  active: boolean;
  ariaLabel?: string | undefined;
  href: string;
  icon: ReactNode;
  label: string;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  trailing?: ReactNode;
}) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      aria-label={ariaLabel}
      className={styles.row}
      data-active={active || undefined}
      href={href}
      onBlur={onPointerLeave}
      onFocus={onPointerEnter}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <span className={styles.iconSlot}>{icon}</span>
      <span className={styles.label}>{label}</span>
      {trailing}
    </Link>
  );
}

function ProgressRow({
  active,
  reducedMotion,
  replayKey,
  route,
  value,
}: {
  active: boolean;
  reducedMotion: boolean;
  replayKey: number;
  route: ApplicationRoute;
  value: number | null;
}) {
  const shown = useCountUp(value, replayKey, reducedMotion);
  return (
    <NavRow
      active={active}
      href={route.href}
      icon={<ProgressRingIcon percent={shown} />}
      ariaLabel={value === null ? undefined : `${route.label}, ${value}% complete`}
      label={route.label}
      trailing={
        <span aria-hidden="true" className={styles.percent}>
          {value === null ? "—" : `${shown}%`}
        </span>
      }
    />
  );
}

function useHoverAnimation<T extends AnimatedHandle>(ref: RefObject<T | null>) {
  return {
    onPointerEnter: () => ref.current?.startAnimation(),
    onPointerLeave: () => ref.current?.stopAnimation(),
  };
}

function SearchRow() {
  const iconRef = useRef<SearchIconHandle>(null);
  const hover = useHoverAnimation(iconRef);
  return (
    <span className={styles.searchWrap} {...hover}>
      <SearchCommand className={styles.row}>
        <span className={styles.iconSlot}>
          <SearchIcon ref={iconRef} size={21} />
        </span>
        <span className={styles.label}>Search</span>
        <kbd aria-hidden="true" className={styles.kbd}>
          ⌘K
        </kbd>
      </SearchCommand>
    </span>
  );
}

function ProfileRow({ active, route }: { active: boolean; route: ApplicationRoute }) {
  const iconRef = useRef<UserIconHandle>(null);
  const hover = useHoverAnimation(iconRef);
  return (
    <NavRow
      active={active}
      href={route.href}
      icon={<UserIcon ref={iconRef} size={21} />}
      label={route.label}
      {...hover}
    />
  );
}

function ExpandableRow({ pathname, route }: { pathname: string; route: ApplicationRoute }) {
  const active = isApplicationRouteActive(pathname, route);
  const [expanded, setExpanded] = useState(active);
  const panelId = `sidebar-${route.icon}-links`;

  useEffect(() => {
    if (active) setExpanded(true);
  }, [active]);

  return (
    <>
      <button
        aria-controls={panelId}
        aria-expanded={expanded}
        className={styles.row}
        data-active={active || undefined}
        onClick={() => setExpanded((value) => !value)}
        type="button"
      >
        <span className={styles.iconSlot}>
          <RedrawingBrainIcon />
        </span>
        <span className={styles.label}>{route.label}</span>
        <ChevronDown aria-hidden="true" className={styles.chevron} />
      </button>
      <div className={styles.subPanel} data-expanded={expanded || undefined} id={panelId}>
        <ul className={styles.subList} inert={!expanded}>
          {route.children?.map((child) => {
            const childActive = pathname === child.href || pathname.startsWith(`${child.href}/`);
            return (
              <li key={child.href}>
                <Link
                  aria-current={childActive ? "page" : undefined}
                  className={styles.subLink}
                  data-active={childActive || undefined}
                  href={child.href}
                >
                  {child.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

export { SidebarLayout };
