import { lazyModule } from "./lazyModule";
import { SystemMaintenanceNotices } from "./components/SystemMaintenanceNotices";
import { Suspense } from "react";
import { authConfig } from "./config/environment";

const MaintenanceTasksPage = lazyModule(() =>
  import("./components/MaintenanceTasksPage").then((module) => ({
    default: module.MaintenanceTasksPage,
  })),
);
const ExportRecordsPage = lazyModule(() =>
  import("./components/ExportRecordsPage").then((module) => ({
    default: module.ExportRecordsPage,
  })),
);
const App = lazyModule(() => import("./App"));
const Auth0AppProvider = lazyModule(() =>
  import("./auth/Auth0AppProvider").then((module) => ({ default: module.Auth0AppProvider })),
);
const RequestAccessPage = lazyModule(() =>
  import("./components/RequestAccessPage").then((module) => ({
    default: module.RequestAccessPage,
  })),
);
const FieldCollectionPage = lazyModule(() =>
  import("./components/field/FieldCollectionPage").then((module) => ({
    default: module.FieldCollectionPage,
  })),
);

const pending = (
  <main className="auth-screen" role="status">
    Loading cemetery workspace…
  </main>
);

export function ApplicationRoot() {
  const path = window.location.pathname.replace(/\/$/u, "");
  if (path === "/field")
    return (
      <Suspense fallback={pending}>
        <FieldCollectionPage />
      </Suspense>
    );
  if (path === "/request-access") {
    return (
      <Suspense fallback={pending}>
        <RequestAccessPage />
      </Suspense>
    );
  }
  const application = (
    <>
      {(path === "/exports" || path === "/tasks") && <SystemMaintenanceNotices />}
      <Suspense fallback={pending}>
        {path === "/exports" ? (
          <ExportRecordsPage />
        ) : path === "/tasks" ? (
          <MaintenanceTasksPage />
        ) : (
          <App />
        )}
      </Suspense>
    </>
  );
  if (authConfig.mode === "disabled") return application;
  return (
    <Suspense fallback={pending}>
      <Auth0AppProvider>{application}</Auth0AppProvider>
    </Suspense>
  );
}
