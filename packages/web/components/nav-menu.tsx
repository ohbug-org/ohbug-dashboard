"use client";

import { usePathname } from "next-intl/client";
import Link from "next/link";
import { useMemo } from "react";

import useCurrentProject from "~/hooks/use-current-project";
import { cn } from "~/libs/utils";

interface NavMenuItem {
  label: string;
  link: string;
  as: string;
}

export default function NavMenu() {
  const { projectId } = useCurrentProject();
  const pathname = usePathname();
  const navMenuList = useMemo<NavMenuItem[]>(
    () => [
      {
        label: "Profile",
        link: "/[projectId]/profile",
        as: `/${projectId}/profile`,
      },
      {
        label: "Issues",
        link: "/[projectId]/issues",
        as: `/${projectId}/issues`,
      },
      {
        label: "Users",
        link: "/[projectId]/users",
        as: `/${projectId}/users`,
      },
      {
        label: "Metrics",
        link: "/[projectId]/metrics",
        as: `/${projectId}/metrics`,
      },
      {
        label: "Feedback",
        link: "/[projectId]/feedbacks",
        as: `/${projectId}/feedbacks`,
      },
      {
        label: "Releases",
        link: "/[projectId]/releases",
        as: `/${projectId}/releases`,
      },
      {
        label: "Alerts",
        link: "/[projectId]/alerts",
        as: `/${projectId}/alerts`,
      },
      {
        label: "Settings",
        link: "/[projectId]/settings",
        as: `/${projectId}/settings`,
      },
    ],
    [projectId],
  );

  return (
    <nav className="flex items-center gap-1">
      {navMenuList.map((item) => {
        const isActive = pathname?.startsWith(item.as);
        return (
          <Link
            key={item.link}
            href={item.as}
            className={cn(
              "inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none",
              isActive && "bg-accent text-accent-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
