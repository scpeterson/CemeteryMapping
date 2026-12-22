import { type ReactNode, useState } from "react";
import { CemeteryAuthProvider } from "./CemeteryAuthProvider";
import { signInMessage } from "./authMessages";
import { useCemeteryAuth } from "./useCemeteryAuth";
import { SessionContext } from "./sessionContext";
import { confirmDiscardChanges } from "../hooks/useDraftState";

type Auth0AppProviderProps = {
  children: ReactNode;
};

export function AuthenticatedShell({ children }: Auth0AppProviderProps) {
  const { error, isAuthenticated, isLoading, loginWithRedirect, logout, user } = useCemeteryAuth();
  const [loginError, setLoginError] = useState("");
  const [logoutFailed, setLogoutFailed] = useState(false);

  async function signIn() {
    try {
      await loginWithRedirect();
    } catch (reason) {
      setLoginError(signInMessage(reason));
    }
  }

  async function signOut() {
    if (!confirmDiscardChanges()) return;
    try {
      await logout({ logoutParams: { returnTo: window.location.origin } });
    } catch {
      setLogoutFailed(true);
    }
  }

  if (isLoading) {
    return (
      <main className="auth-screen" role="status">
        Connecting to cemetery access...
      </main>
    );
  }

  if (error || (loginError && !isAuthenticated)) {
    return (
      <main className="auth-screen auth-screen-error" role="alert">
        <h1>Unable to sign in</h1>
        <p>{loginError || signInMessage(error)}</p>
        <button type="button" onClick={() => void signIn()}>
          Try again
        </button>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="auth-screen">
        <h1>Cemetery Mapping</h1>
        <p>Sign in with an approved account to access cemetery records.</p>
        <button type="button" onClick={() => void signIn()}>
          Sign in
        </button>
        <p>
          Need an account? <a href="/request-access">Request access</a>
        </p>
      </main>
    );
  }

  return (
    <SessionContext.Provider
      value={{
        accountId: user?.sub,
        identity: user?.email ?? user?.name ?? "Signed in",
        signOut: () => void signOut(),
      }}
    >
      {logoutFailed && (
        <p role="alert">
          Sign-out could not be confirmed. Try signing out again before leaving this device.
        </p>
      )}
      {children}
    </SessionContext.Provider>
  );
}

export function Auth0AppProvider({ children }: Auth0AppProviderProps) {
  return (
    <CemeteryAuthProvider>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </CemeteryAuthProvider>
  );
}
