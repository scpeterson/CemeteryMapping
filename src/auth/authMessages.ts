// Provider messages may contain callback parameters or internal configuration.
export function signInMessage(error: unknown) {
  const code = error && typeof error === "object" && "error" in error ? error.error : undefined;
  switch (code) {
    case "access_denied":
      return "Access was denied. Try an approved account or contact your administrator.";
    case "popup_open":
      return "The sign-in window was blocked. Allow pop-ups for this site and try again.";
    case "cancelled":
    case "popup_closed":
      return "The sign-in window closed before sign-in finished. Try again when ready.";
    case "timeout":
    case "network_error":
      return "Couldn't reach the sign-in service. Check your connection and try again.";
    default:
      return "Sign-in could not be completed. Try again or contact your administrator.";
  }
}
