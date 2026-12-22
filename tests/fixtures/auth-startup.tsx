import { Auth0Context, type Auth0ContextInterface } from "@auth0/auth0-react";
import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { AuthenticatedShell } from "../../src/auth/Auth0AppProvider";
import { useAccountSession } from "../../src/auth/sessionContext";
import { authorizedFetch } from "../../src/api/apiClient";

const identity = {
  isLoading: false,
  isAuthenticated: true,
  user: { sub: "test-user", email: "test@example.test" },
  logout: async () => {
    throw new Error("private sign-out details");
  },
  getAccessTokenSilently: async () => "startup-test-token",
} as Auth0ContextInterface;

export function StartupRequest() {
  const session = useAccountSession();
  useEffect(() => {
    void authorizedFetch("/auth-startup-probe");
  }, []);
  return (
    <>
      <p>Authenticated child mounted</p>
      <button onClick={session?.signOut}>Sign out</button>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Auth0Context.Provider value={identity}>
      <AuthenticatedShell>
        <StartupRequest />
      </AuthenticatedShell>
    </Auth0Context.Provider>
  </StrictMode>,
);
