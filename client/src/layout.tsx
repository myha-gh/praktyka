import { useState } from "react";
import CMDK from "@/features/cmdk/views/cmdk";
import CreateProjectDialog from "@/features/project/components/create-project-dialog";
import BackgroundSync from "@/features/project/components/background-sync";
import { Outlet, useRouterState } from "@tanstack/react-router";
import Navigation from "@/shared/components/navigation";
import Onboarding from "@/features/onboarding/views/onboarding";
import SignIn from "@/features/auth/views/sign-in";
import { useSession } from "@/shared/contexts/workspace-context";
import { pages } from "./router";

export default function Layout() {
  const [creating, setCreating] = useState(false);
  const { profile, group } = useSession();
  const section = useRouterState({
    select: (state) => {
      const segment = state.location.pathname.split("/")[1];
      if (segment === "settings") return segment;
      return pages.find((page) => page.name === segment)?.name ?? "projects";
    },
  });

  if (!profile || !group) {
    return (
      <main className="workspace-main min-w-0 min-h-svh bg-background">
        <div className="page [--page-top:30px] [--page-inline:clamp(20px,3vw,46px)] w-full px-(--page-inline) py-(--page-top) min-[851px]:has-[>.notes-workspace]:flex min-[851px]:has-[>.notes-workspace]:flex-col min-[851px]:has-[>.notes-workspace]:min-h-dvh min-[851px]:has-[>.notes-workspace]:pb-0 max-[767px]:[--page-top:calc(20px+env(safe-area-inset-top))] max-[767px]:[--page-inline:16px] max-[767px]:pb-[calc(var(--page-actions-bottom)+72px)] max-[767px]:pl-[max(var(--page-inline),env(safe-area-inset-left))] max-[767px]:pr-[max(var(--page-inline),env(safe-area-inset-right))] has-[.calendar-page]:p-0 has-[.pomodoro]:p-0">
          {profile ? <Onboarding /> : <SignIn />}
        </div>
      </main>
    );
  }

  return (
    <>
      <main className="workspace-main min-w-0 min-h-svh bg-background">
        <div className="page [--page-top:30px] [--page-inline:clamp(20px,3vw,46px)] w-full px-(--page-inline) py-(--page-top) min-[851px]:has-[>.notes-workspace]:flex min-[851px]:has-[>.notes-workspace]:flex-col min-[851px]:has-[>.notes-workspace]:min-h-dvh min-[851px]:has-[>.notes-workspace]:pb-0 max-[767px]:[--page-top:calc(20px+env(safe-area-inset-top))] max-[767px]:[--page-inline:16px] max-[767px]:pb-[calc(var(--page-actions-bottom)+72px)] max-[767px]:pl-[max(var(--page-inline),env(safe-area-inset-left))] max-[767px]:pr-[max(var(--page-inline),env(safe-area-inset-right))] has-[.calendar-page]:p-0 has-[.pomodoro]:p-0">
          <Outlet />
        </div>
      </main>
      <BackgroundSync />
      <Navigation page={section} commands={<CMDK onCreateProject={() => setCreating(true)} creatingProject={creating} />} />
      <CreateProjectDialog open={creating} onChange={setCreating} />
    </>
  );
}
