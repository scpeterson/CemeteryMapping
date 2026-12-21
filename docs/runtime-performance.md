---
layout: default
title: Runtime performance measurement
---

# Runtime performance measurement

Measure a workload before changing it. The tools below retain raw samples and distinguish browser interaction, repository wall time, query round trips and serialized payload size. They do not change application behavior, database settings or indexes.

## Repeat a browser baseline

Run `npm ci`, then `npm run benchmark:runtime`. Install the matching Chromium browser if it is not already available. The runner starts an isolated Vite fixture server on port 5198, blocks external imagery, runs with one worker and no retries, and writes JSON attachments, a JSON test report and Playwright traces under `test-results/map-benchmark/`. Inspect a trace with `npx playwright show-trace <trace.zip>`.

The map benchmark compares full replacement, direct incremental update, and the existing application updater for one changed feature among 1,000 and 5,000 polygons. It alternates modes, excludes two warmups and records seven samples per mode. Timing ends when the source-update promise resolves; it is not whole-screen paint latency.

Record-selection benchmarks reload the fixture before each selection, exclude two warmups and retain seven samples. Click-to-ready includes Playwright actionability/polling and two animation frames after expected content appears. It excludes search, backend and real media latency. Chromium `TaskDuration` measures main-thread work during that interval, not React render time or INP. Request counts and JSON body sizes cover record detail/Overview requests only, excluding startup, search, lookups and images. Grave selection must request one grave detail; marker selection must request one Overview and no full grave details.

The separate **Runtime benchmarks** workflow uses the same version/digest-pinned Playwright container as CI. It runs when benchmark tooling changes and can be dispatched manually after merge. Its `runtime-benchmarks` artifact retains samples and traces for 14 days. Correctness and request-budget assertions can fail the job; elapsed milliseconds have no pass/fail threshold. Compare results on the same runner, build, browser version and data shape. This job is separate from the required application CI aggregate.

## Repeat a database baseline

From a configured local checkout, run `npm run db:benchmark -- --env dev --runs 9` (or `--env test`). The benchmark uses a read-only runtime API-role pool and verifies the spatial fingerprint is unchanged. It excludes two warmups and measures nine repository calls per workload. It does not run HTTP requests or model Cloudflare/network/authentication latency. Selected grave/marker workloads use the first active mapped records; inspect additional representative records before generalizing.

Each sample records data-query count, total round trips including transaction/control statements, summed query duration and UTF-8 serialized response size. Repeated identical SQL calls count separately. Summed query duration can exceed repository wall time when queries overlap. The reported sample p95 is a sample quantile; with nine samples it is the maximum, not a reliable estimate of population p95.

`db/backups/query-benchmarks/<run>/summary.json` contains measurements without SQL, parameters or response values. Private `benchmark.json` and `before.json` retain EXPLAIN ANALYZE plans and parameters, with directory/file permissions 0700/0600. Review artifacts before sharing. The default run does not update statistics; the existing optional `--refresh-statistics` flag explicitly runs ANALYZE and is unnecessary for this baseline.

## MapLibre 6.23.0 recovery verification

With source error handling enabled, the local Chromium benchmark measured the following median times for one status change. The application updater includes snapshot comparison and source error monitoring.

| Map features | Full replacement | Application updater |
| ------------ | ---------------: | ------------------: |
| 1,000        |           5.2 ms |              3.2 ms |
| 5,000        |          22.0 ms |             14.4 ms |

These measurements cover successful updates in the Vite fixture. They do not measure recovery time or hosted performance. Separate browser tests forced worker failures to verify automatic replacement and manual retry.

## December 15, 2026 baseline

The [raw measurement summary](performance/runtime-baseline-2026-12-15.json) records application revision `040e89a4`, Node 24.24.0, Playwright 1.66.0, and local macOS ARM64. Browser measurements used the development build, synthetic records and no throttling. Repository measurements used local DEV through its read-only API role. SQL plans and private record values are not published.

| Map features | Full replacement median | Direct incremental median | Existing application updater median |
| ------------ | ----------------------- | ------------------------- | ----------------------------------- |
| 1,000        | 3.7 ms                  | 2.2 ms                    | 2.1 ms                              |
| 5,000        | 21.4 ms                 | 13.2 ms                   | 14.3 ms                             |

| Browser selection | Click-to-ready median | Detail/Overview requests | JSON body bytes |
| ----------------- | --------------------- | ------------------------ | --------------- |
| Grave             | 120.2 ms              | 1                        | 2,445           |
| Marker            | 127.3 ms              | 2                        | 2,178           |

| Local DEV repository workload | Median   | Data queries | Total round trips | JSON bytes |
| ----------------------------- | -------- | ------------ | ----------------- | ---------- |
| Map                           | 74.71 ms | 6            | 6                 | 1,155,659  |
| Grave detail                  | 7.85 ms  | 8            | 8                 | 2,986      |
| Marker detail                 | 5.75 ms  | 4            | 4                 | 2,470      |
| Marker Overview               | 2.82 ms  | 3            | 3                 | 615        |
| Exact grave search            | 26.66 ms | 1            | 4                 | 831        |
| Broad search                  | 48.90 ms | 1            | 4                 | 30,483     |
| No-match search               | 27.01 ms | 1            | 4                 | 2          |

The existing incremental map path remains useful in this local sample, and marker Overview avoids full-grave requests. The map is the largest serialized response; compression, caching and real hosted transfer timing need measurement before recommending transport changes. These observations justify retaining the current paths and collecting production-build/hosted traces before optimizing further.

Core Web Vitals (LCP, CLS and INP), Lighthouse scores, production React render costs and real-user percentiles were not measured. Playwright traces and task metrics provide a controlled fixture baseline; they do not substitute for those measurements. No Chrome DevTools MCP trace analyzer was available in this session.

Validation: all three browser benchmarks passed, query-meter/formatting regressions passed, and the DEV benchmark completed with unchanged spatial records. The runtime pool remained read-only throughout.
