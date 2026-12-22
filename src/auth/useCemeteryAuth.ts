import { useAuth0 } from "@auth0/auth0-react";
import { useLayoutEffect } from "react";
import { setAccessTokenProvider } from "../api/apiClient";

export function useCemeteryAuth() {
  const auth = useAuth0();
  const { getAccessTokenSilently, isAuthenticated, user } = auth;
  // Install authentication before descendant passive effects issue API requests.
  useLayoutEffect(() => {
    setAccessTokenProvider(isAuthenticated ? () => getAccessTokenSilently() : undefined);
    return () => setAccessTokenProvider(undefined);
  }, [getAccessTokenSilently, isAuthenticated, user?.sub]);
  return auth;
}
