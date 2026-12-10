
import ReactDOM from "react-dom/client";
import { useState, useEffect } from "react";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { routeTree } from "./routeTree.gen";
import apiClient from "#/api/client";
import type { User } from "@repo/contract";

const queryClient = new QueryClient();

const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
  context: {
    accessToken: null,
    setAccessToken: () => {},
    user: null,
  },
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const rootElement = document.getElementById("app")!;

const Wrapper = () => {
  const storageKey = "conduit_token";
  

  const [accessToken, setAccessTokenState] = useState<string | null>(() => 
    localStorage.getItem(storageKey)
  );
  const [user, setUser] = useState<User | null>(null);

  const setAccessToken = (token: string | null) => {
    setAccessTokenState(token);
    if (token) {
      localStorage.setItem(storageKey, token);
    } else {
      localStorage.removeItem(storageKey);
      setUser(null);
    }
  };

  useEffect(() => {
    if (accessToken) {
      apiClient.auth.me({ accessToken })
        .then((data) => setUser(data.user))
        .catch(() => setAccessToken(null));
    }
  }, [accessToken]);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} context={{ accessToken, setAccessToken, user }} />
    </QueryClientProvider>
  );
};

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<Wrapper />);
}