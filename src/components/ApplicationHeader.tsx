import { lazyModule } from "../lazyModule";
import { TaskReminderLink } from "./TaskReminderLink";
import { roleForCemetery } from "../lib/selectionPermissions";
import { Suspense, useEffect, useRef, useState } from "react";
import { Download, BarChart3, MapPinned, Menu, ShieldCheck, UserRound } from "lucide-react";
import { useAccountSession } from "../auth/sessionContext";
import type { CurrentUser } from "../types";
import { apiBaseUrl, appEnvironment, appVersionMetadata } from "../config/environment";

const helpLink = (
  <a
    href="https://help.nhcemeteries.org/user-guide.html"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Help: open the User Guide in a new tab"
    title="User Guide (new tab)"
  >
    ? Help
  </a>
);

const CemeteryRules = lazyModule(() => import("./CemeteryRules"));

type ApplicationHeaderProps = {
  cemeteryScopeLabel: string;
  currentUser?: CurrentUser;
  cemeteries?: { id: string; name: string }[];
  cemeteryScope?: string;
  onCemeteryScopeChange?: (id: string) => void;
  onOpenProfile: () => void;
  onOpenWhatsNew: () => void;
  onOpenReports: () => void;
  onOpenAdmin: () => void;
  onOpenCreateGravesite: () => void;
};

export function ApplicationHeader({
  cemeteryScopeLabel,
  cemeteries,
  cemeteryScope,
  onCemeteryScopeChange,
  currentUser,
  onOpenProfile,
  onOpenWhatsNew,
  onOpenReports,
  onOpenAdmin,
  onOpenCreateGravesite,
}: ApplicationHeaderProps) {
  const session = useAccountSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: MouseEvent) => {
      if (
        !event
          .composedPath()
          .some(
            (node) =>
              node instanceof Element &&
              node.matches('.application-header, dialog, [role="dialog"]'),
          )
      )
        setMenuOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuOpen]);

  return (
    <header
      className="application-header"
      onClickCapture={(event) => {
        // Safari does not focus clicked buttons. Record the opener before a lazy
        // dialog mounts so closing it restores focus to the action that opened it.
        if (event.target instanceof Element)
          event.target.closest<HTMLButtonElement>("button")?.focus();
      }}
      onKeyDown={(event) => {
        if (
          event.key === "Escape" &&
          menuOpen &&
          !(event.target instanceof Element && event.target.closest("dialog"))
        ) {
          event.preventDefault();
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="application-brand">
        <div className="application-title">
          <h1>Cemetery Map</h1>
          <button
            type="button"
            className={`environment-badge environment-${appEnvironment.toLowerCase()}`}
            aria-label={`${appEnvironment} v${appVersionMetadata.version}: What's new`}
            aria-haspopup="dialog"
            onClick={onOpenWhatsNew}
            title={`Version: ${appVersionMetadata.version} (${appVersionMetadata.gitSha})\nBuild: ${appVersionMetadata.buildTime}\nAPI: ${apiBaseUrl}`}
          >
            <span>{appEnvironment}</span> <span className="environment-badge-separator">·</span>{" "}
            <span>v{appVersionMetadata.version}</span>
          </button>
        </div>
        <p>{cemeteryScopeLabel}</p>
        {currentUser &&
        (currentUser.role === "admin" || (cemeteries?.length ?? 0) > 1) &&
        cemeteries?.length ? (
          <label className="cemetery-scope" htmlFor="cemetery-scope">
            <span className="sr-only">Cemetery</span>
            <select
              id="cemetery-scope"
              aria-label="Cemetery"
              value={cemeteryScope}
              onChange={(event) => onCemeteryScopeChange?.(event.target.value)}
            >
              {currentUser.role === "admin" ? <option value="">All cemeteries</option> : null}
              {cemeteries.map((cemetery) => (
                <option key={cemetery.id} value={cemetery.id}>
                  {cemetery.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      {currentUser ? (
        <>
          <button
            ref={menuButton}
            type="button"
            className="application-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="application-actions"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Menu size={18} aria-hidden="true" /> Menu
          </button>
          <nav
            id="application-actions"
            className="application-actions"
            aria-label="Application actions"
            data-open={menuOpen}
          >
            {["admin", "cemetery-admin"].includes(roleForCemetery(currentUser, cemeteryScope)) &&
            currentUser.permissions.canUpdateGravesites ? (
              <button type="button" onClick={onOpenCreateGravesite}>
                Add gravesite
              </button>
            ) : null}
            <button
              type="button"
              onClick={onOpenProfile}
              title="Edit your contact details and preferred cemetery."
            >
              <UserRound size={16} aria-hidden="true" /> My profile
            </button>
            <button
              type="button"
              onClick={onOpenReports}
              aria-label="Open reports: run saved cemetery reports and guided queries"
              title="Open reports: run saved cemetery reports and guided queries."
            >
              <BarChart3 size={16} aria-hidden="true" /> Reports
            </button>
            <a
              href="/exports/"
              aria-label="Export cemetery records"
              title="Download scoped CSV and GeoJSON records."
            >
              <Download size={16} aria-hidden="true" />
              Export
            </a>
            {Boolean(cemeteries?.length) && (
              <Suspense fallback={null}>
                <CemeteryRules
                  key={cemeteryScope || "all"}
                  cemeteries={cemeteries!}
                  cemeteryScope={cemeteryScope}
                />
              </Suspense>
            )}
            {currentUser.role !== "reader" ? <TaskReminderLink accountId={currentUser.id} /> : null}
            {currentUser.role !== "reader" ? (
              <a
                href="/field/"
                aria-label="Open field collection: prepare records and save work offline"
                title="Prepare records and collect field observations and photos."
              >
                <MapPinned size={16} aria-hidden="true" />
                Field
              </a>
            ) : null}
            <span className="help-link-menu">{helpLink}</span>
            {currentUser.permissions.canOpenAdminPanel ? (
              <>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  aria-label="Open administration: manage users, records, lookups, audits, and system events"
                  title="Open administration: manage users, records, lookups, audits, and system events."
                >
                  <ShieldCheck size={16} aria-hidden="true" /> Admin
                </button>
              </>
            ) : null}
          </nav>
        </>
      ) : null}
      {session || currentUser ? (
        <div className="auth-session" role="group" aria-label="Account and help">
          {session ? <span title={session.identity}>{session.identity}</span> : null}
          {currentUser ? <span className="help-link-account">{helpLink}</span> : null}
          {session ? (
            <button type="button" onClick={session.signOut}>
              Sign out
            </button>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
