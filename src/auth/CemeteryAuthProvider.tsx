import { Auth0Provider } from "@auth0/auth0-react";
import { Component, type ReactNode } from "react";
import { authConfig } from "../config/environment";
import { Notice } from "../components/ui/Feedback";

type Props = { children: ReactNode; field?: boolean };

function Unavailable({ field, retry }: { field?: boolean; retry?: () => void }) {
  const message = retry
    ? "Unable to start the session. Try again or reopen this page in a supported browser."
    : "Sign-in settings are incomplete or invalid. Contact your administrator.";
  if (field)
    return (
      <Notice tone="error">
        {message} Saved fieldwork remains on this device.
        {retry && (
          <button type="button" onClick={retry}>
            Retry sign-in
          </button>
        )}
      </Notice>
    );
  return (
    <main className="auth-screen auth-screen-error" role="alert">
      <h1>Unable to open the cemetery workspace</h1>
      <p>{message}</p>
      {retry && (
        <button type="button" onClick={retry}>
          Try again
        </button>
      )}
    </main>
  );
}

// The SDK can throw while constructing its client, before useAuth0 can report
// an error. On /field this boundary surrounds only the connection controls.
class SessionBoundary extends Component<Props> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <Unavailable field={this.props.field} retry={() => this.setState({ failed: false })} />
      );
    return this.props.children;
  }
}

export function CemeteryAuthProvider({ field, children }: Props) {
  if (authConfig.mode !== "auth0") return <Unavailable field={field} />;
  const { domain, clientId, audience, scope } = authConfig;
  return (
    <SessionBoundary field={field}>
      <Auth0Provider
        domain={domain}
        clientId={clientId}
        authorizationParams={{ audience, scope, redirect_uri: window.location.origin }}
      >
        {children}
      </Auth0Provider>
    </SessionBoundary>
  );
}
