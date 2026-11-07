import type { UserRole } from "@/types";

export const citizenPaths = {
  home: "/home",
  safety: "/safety",
  services: "/services",
  cases: "/cases",
  profile: "/profile",
} as const;

export type CitizenTab = keyof typeof citizenPaths;

export const lawyerPaths = {
  cases: "/lawyer/cases",
  contracts: "/lawyer/contracts",
  consultations: "/lawyer/consultations",
  wallet: "/lawyer/wallet",
  profile: "/lawyer/profile",
} as const;

export type LawyerTab = keyof typeof lawyerPaths;

export const adminPaths = {
  dashboard: "/admin",
  events: "/admin/events",
  specialists: "/admin/specialists",
  freelance: "/admin/freelance",
  users: "/admin/users",
  blog: "/admin/blog",
  settings: "/admin/settings",
} as const;

export type AdminTab = keyof typeof adminPaths;

export const marketingPaths = ["/", "/#features"] as const;

export const authPaths = {
  login: "/auth",
  lawyerRegister: "/auth/lawyer",
} as const;

export function isMarketingPath(pathname: string): boolean {
  return pathname === "/";
}

export function isAuthPath(pathname: string): boolean {
  return pathname === authPaths.login || pathname.startsWith(`${authPaths.login}/`);
}

export function isPublicPath(pathname: string): boolean {
  return (
    isMarketingPath(pathname) ||
    isAuthPath(pathname) ||
    pathname === "/how-it-works" ||
    pathname === "/blog" ||
    pathname.startsWith("/blog/")
  );
}

export function roleHomePath(role: UserRole): string {
  if (role === "admin") return adminPaths.dashboard;
  if (role === "lawyer") return lawyerPaths.cases;
  return citizenPaths.home;
}

export function parsePathname(pathname: string): {
  role: UserRole | null;
  citizenTab?: CitizenTab;
  lawyerTab?: LawyerTab;
  adminTab?: AdminTab;
} {
  if (isPublicPath(pathname)) {
    return { role: null };
  }

  if (pathname.startsWith("/admin")) {
    const entry = (Object.entries(adminPaths) as [AdminTab, string][]).find(
      ([, path]) => path === pathname
    );
    return { role: "admin", adminTab: entry?.[0] ?? "dashboard" };
  }

  if (pathname.startsWith("/lawyer")) {
    const entry = (Object.entries(lawyerPaths) as [LawyerTab, string][]).find(
      ([, path]) => path === pathname
    );
    return { role: "lawyer", lawyerTab: entry?.[0] ?? "cases" };
  }

  if (pathname === citizenPaths.safety) {
    return { role: "citizen", citizenTab: "home" };
  }

  const entry = (Object.entries(citizenPaths) as [CitizenTab, string][]).find(
    ([, path]) => path === pathname
  );
  return { role: "citizen", citizenTab: entry?.[0] ?? "home" };
}
