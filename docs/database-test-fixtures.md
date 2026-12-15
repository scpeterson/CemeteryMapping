---
layout: default
title: Database test fixtures
---

# Database test fixtures

Use `scripts/lib/database-fixtures.mjs` for integration tests that need current-schema cemetery records. These builders create their own records rather than selecting an arbitrary grave, marker, or burial from demo or imported data. They reuse only migration-seeded lookup codes.

```js
import { withDatabaseFixture, createMarkerFixture } from "./lib/database-fixtures.mjs";

await withDatabaseFixture(async ({ client, pool }) => {
  const marker = await createMarkerFixture(client);
  // Query/assert with client; pass pool to repositories that open transactions.
});
```

`withDatabaseFixture` requires `APP_ENV=test`, opens one administrative test connection, begins a transaction, and always rolls back and closes it. Repository transactions through `pool` become uniquely named savepoints, so their commits cannot escape the outer rollback. Await operations sequentially on this single connection. Do not issue an outer COMMIT, change connections, or pass this pool to tests of real concurrent commits.

`createGravesiteFixture(client, {status, name})` creates a cemetery, section, lot and grave and returns their UUIDs plus a unique `graveKey`. `createMarkerFixture(client, location?)` adds a linked upright granite marker with single scope and good condition. Omit location to create an independent cemetery graph. Both builders must run inside a caller-owned rollback transaction. Lookup prerequisites fail clearly if migrations are missing.

The existing `createInspectionFixture` builds on the shared marker graph and adds independent field/NHG observations and two linked photos. Historical migration tests retain their explicit schema changes and transactions; tests of concurrency or committed state retain their dedicated schemas and cleanup. Global historical data-repair assertions are not replaced by these builders.

Initial adoption covers burial creation, military unit updates, marker creation, unlinked-marker quality counts, and all inspection-fixture consumers. The photo-context test now checks its own marker and creates an explicit foreign marker rather than asserting that every photo in a developer database came from the original 2026 backfill.

Run `APP_ENV=test npm run test:db-rules` against a migrated TEST database. The suite includes lifecycle regressions for isolation, outer rollback after nested commits, nested rollback, callback errors and SQL errors. CI runs the same suite. These tests create database metadata only; tests that write media files own and remove their temporary directories separately.
