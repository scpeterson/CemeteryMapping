import { useState } from "react";
import { CemeteryAuthProvider } from "../../auth/CemeteryAuthProvider";
import { signInMessage } from "../../auth/authMessages";
import { useCemeteryAuth } from "../../auth/useCemeteryAuth";
import { authConfig } from "../../config/environment";
import { fetchCurrentUser } from "../../api/cemeteryApi";
import type { CurrentUser } from "../../types";
import { Notice } from "../ui/Feedback";

type Props = { onConnected: (user: CurrentUser) => Promise<void>; disabled?: boolean };
function ConnectButton({ onConnected, disabled }: Props) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <>
      <button
        type="button"
        disabled={busy || disabled}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            await onConnected(await fetchCurrentUser());
          } catch (e) {
            setError(e instanceof Error ? e.message : "Unable to verify this account.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Checking access…" : "Connect to cemetery records"}
      </button>
      {error && <Notice tone="error">{error}</Notice>}
    </>
  );
}
function AuthenticatedConnection(props: Props) {
  const { isAuthenticated, isLoading, loginWithPopup, error } = useCemeteryAuth();
  const [message, setMessage] = useState("");
  const [opening, setOpening] = useState(false);

  async function signIn() {
    setOpening(true);
    setMessage("");
    try {
      await loginWithPopup();
    } catch (reason) {
      setMessage(signInMessage(reason));
    } finally {
      setOpening(false);
    }
  }

  if (isLoading) return <Notice>Checking sign-in…</Notice>;
  if (isAuthenticated) return <ConnectButton {...props} />;
  return (
    <>
      {!opening && (message || error) && (
        <Notice tone="error">
          {message || signInMessage(error)} Saved fieldwork remains on this device.
        </Notice>
      )}
      <button type="button" disabled={props.disabled || opening} onClick={signIn}>
        {opening ? "Waiting for sign-in…" : "Sign in to synchronize"}
      </button>
    </>
  );
}
export function FieldConnection(props: Props) {
  if (authConfig.mode === "disabled") return <ConnectButton {...props} />;
  return (
    <CemeteryAuthProvider field>
      <AuthenticatedConnection {...props} />
    </CemeteryAuthProvider>
  );
}
