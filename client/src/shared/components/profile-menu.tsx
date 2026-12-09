import P from "@/shared/components/typography/p";
import { useSyncExternalStore } from "react";
import { Link } from "@tanstack/react-router";
import { LogOut, Settings, UserRound, WifiOff } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import ActionTooltip from "./action-tooltip";
import { useSession } from "@/shared/contexts/workspace-context";
import { initials } from "@/shared/lib/initials";

function subscribeToConnection(update: () => void) {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
  };
}

function isOffline() {
  return !navigator.onLine;
}

export default function ProfileMenu({ current }: { current?: boolean }) {
  const { profile, group, signOut } = useSession();
  const offline = useSyncExternalStore(subscribeToConnection, isOffline);
  const name = profile?.name ?? "Гість";
  const groupName = group?.name ?? "група не вибрана";
  const mark = (profile && initials(profile.name)) || <UserRound size={18} />;

  return (
    <DropdownMenu.Root>
      <ActionTooltip label={offline ? "Немає підключення до інтернету" : "Профіль"} sideOffset={12}>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            className="dock-action grid place-items-center w-[clamp(34px,11vw,43px)] h-10 rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-foreground aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-(--green) dock-profile data-offline:text-[#e1b36c] max-[767px]:flex-none max-[767px]:size-11"
            data-offline={offline || undefined}
            aria-current={current ? "page" : undefined}
            aria-label={`Меню профілю: ${name}, ${groupName}`}
          >
            <span className="dock-profile-mark grid place-items-center text-xs/normal font-[650]" aria-hidden="true">
              {mark}
            </span>
          </button>
        </DropdownMenu.Trigger>
      </ActionTooltip>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="profile-menu pointer-coarse:[&_[role=menuitem]]:min-h-11 z-60 w-65 max-w-[calc(100vw-24px)] p-1 border border-border rounded-[10px] bg-card shadow-[0_8px_25px_#0006] **:[[role=menuitem]]:flex **:[[role=menuitem]]:items-center **:[[role=menuitem]]:gap-2 **:[[role=menuitem]]:px-2.25 **:[[role=menuitem]]:py-1.75 **:[[role=menuitem]]:rounded-[5px] **:[[role=menuitem]]:outline-none **:[[role=menuitem]]:cursor-pointer **:data-highlighted:bg-accent"
          align="end"
          side="top"
          sideOffset={12}
          collisionPadding={12}
        >
          <DropdownMenu.Label className="profile-menu-header flex items-center gap-2.5 px-2.25 py-2">
            <span className="profile-menu-avatar grid flex-none place-items-center size-8.5 rounded-full bg-accent text-xs/normal font-[650]" aria-hidden="true">
              {mark}
            </span>
            <span className="profile-menu-identity grid min-w-0 text-[13px] leading-[1.35] *:truncate">
              <strong>{name}</strong>
              <span className="muted text-muted-foreground">Група: {groupName}</span>
            </span>
          </DropdownMenu.Label>
          {offline && (
            <P className="profile-menu-status flex items-center gap-1.5 px-2.25 pb-1.5 text-[#e1b36c] text-xs/normal">
              <WifiOff size={14} aria-hidden="true" />
              Немає інтернету · збереження недоступне
            </P>
          )}
          <DropdownMenu.Separator className="profile-menu-separator h-px my-1 bg-border" />
          <DropdownMenu.Item asChild>
            <Link to="/settings">
              <Settings size={15} aria-hidden="true" />
              Налаштування
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={signOut}>
            <LogOut size={15} aria-hidden="true" />
            Вийти
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
