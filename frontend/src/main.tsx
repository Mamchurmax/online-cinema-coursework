import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";

import { ApiError } from "./api/client";
import { AuthProvider } from "./auth/AuthProvider";
import "./index.css";
import { router } from "./router";
import { syncAriaInvalid } from "./utils/userInvalidAria";

// Popover is new enough that older browsers (e.g. Safari before 17) lack it.
if (!("popover" in HTMLElement.prototype)) {
  void import("@oddbird/popover-polyfill");
}

syncAriaInvalid();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      // Retry network failures and 5xx, but not 4xx: a 404 will not fix itself.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status < 500) && failureCount < 2,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
