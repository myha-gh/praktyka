import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/shared/lib/query-client";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { Toaster } from "sonner";
import SessionProvider from "@/shared/providers/session-provider";
import { router } from "@/router";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing React root");
createRoot(root).render(
  <QueryClientProvider client={queryClient}><SessionProvider>
    <RouterProvider router={router} />
    <Toaster theme="dark" position="bottom-right" closeButton
      mobileOffset={{ bottom: "calc(var(--page-actions-bottom) + 70px)", left: 12, right: 12 }} />
  </SessionProvider></QueryClientProvider>,
);
