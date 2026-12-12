export type ApplicationRoute = {
  href: string;
  label: string;
  icon:
    | "ai"
    | "caregiver"
    | "glossary"
    | "home"
    | "journey"
    | "profile"
    | "progress"
    | "resources"
    | "stories";
  /** Sub-destinations shown when the item expands, such as Resources → Articles and Glossary. */
  children?: readonly { href: string; label: string }[];
};

export function isApplicationRouteActive(pathname: string, route: ApplicationRoute) {
  if (route.href === "/") return pathname === route.href;
  const matches = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  return matches(route.href) || (route.children?.some((child) => matches(child.href)) ?? false);
}

export const applicationRoutes = [
  {
    href: "/",
    label: "Home",
    icon: "home",
  },
] as const satisfies readonly ApplicationRoute[];

export const protectedApplicationRoutes = [
  {
    href: "/journey",
    label: "Journey",
    icon: "journey",
  },
  { href: "/caregiver", label: "Caregiver", icon: "caregiver" },
  { href: "/progress", label: "Progress", icon: "progress" },
  { href: "/stories", label: "Stories", icon: "stories" },
  {
    href: "/resources",
    label: "Resources",
    icon: "resources",
    children: [
      { href: "/resources", label: "Articles" },
      { href: "/glossary", label: "Glossary" },
    ],
  },
  { href: "/profile", label: "Profile", icon: "profile" },
] as const satisfies readonly ApplicationRoute[];
