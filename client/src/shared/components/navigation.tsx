import { Link } from "@tanstack/react-router";
import ActionTooltip from "./action-tooltip";
import ProfileMenu from "./profile-menu";
import type { ReactNode } from "react";
import { pages, type PageName } from "@/router";

export default function Navigation({ page, commands }: { page: PageName | "settings"; commands: ReactNode }) {
  return (
    <nav
      className="navigation-dock fixed z-40 bottom-(--dock-bottom) left-1/2 -translate-x-1/2 flex items-center gap-[clamp(2px,1vw,7px)] p-1.75 border border-border rounded-[15px] bg-[#101011] shadow-[0_8px_28px_#0007] max-[767px]:max-w-[calc(100%-16px)]"
      aria-label="Розділи"
    >
      {commands}
      {pages.map(({ name, label, icon: Icon }) => (
        <ActionTooltip key={name} label={label} sideOffset={12}>
          <Link
            className="dock-action grid place-items-center w-[clamp(34px,11vw,43px)] h-10 rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-foreground aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-(--green) max-[767px]:flex-none max-[767px]:size-11"
            to={`/${name}`}
            aria-label={label}
            aria-current={page === name ? "page" : undefined}
          >
            <Icon size={19} aria-hidden="true" />
          </Link>
        </ActionTooltip>
      ))}
      <span
        className="dock-divider w-px h-5.25 bg-border"
        aria-hidden="true"
      />
      <ProfileMenu current={page === "settings"} />
    </nav>
  );
}
