"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons";
import type { DashboardSection } from "@/lib/dashboard";

export function DashboardTabs({ sections }: { sections: DashboardSection[] }) {
  const pathname = usePathname();

  return (
    <nav className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" aria-label="Navigation du tableau de bord">
      {sections.map((section) => {
        const active = section.href === "/espace" ? pathname === "/espace" : pathname.startsWith(section.href);
        return (
          <Link
            key={section.href}
            href={section.href}
            className={`btn btn-sm shrink-0 ${active ? "btn-primary" : "btn-ghost"}`}
            aria-current={active ? "page" : undefined}
          >
            <Icon name={section.icon} size={14} /> {section.label}
          </Link>
        );
      })}
    </nav>
  );
}
