---
layout: default
title: API response contracts
---

# API response contracts

Burial fetch/create/update responses and marker Overview summaries use shared wire types in `shared/recordResponseTypes.d.mts`. Frontend types re-export these definitions. The dependency-free runtime parsers in `shared/recordResponseContracts.mjs` validate unknown JSON at these API boundaries before components receive it.

Required fields and collection shapes must match the contract. Optional nullable fields normalize to undefined; historical date text and custom classification lookup codes remain supported. Missing classification stays unrecorded: the parser never infers burial or inscription status from dates. Unknown fields are omitted from parsed records.

The marker Overview repository validates its projected response and requires both classification SQL aliases, preventing an omitted projection from silently becoming a default interment. Existing ownership visibility rules still apply. Other endpoints and full gravesite payloads retain their existing contracts; this is the first increment of runtime validation.

Malformed successful responses produce a generic recovery message without exposing record values. Burial drafts remain available after a failed response; marker summaries offer the existing retry action. A failed response after a write does not prove the write failed: reload the record before retrying a save.

Run `npm run typecheck:contracts` for strict checking of the runtime parser, `node --test scripts/record-response-contracts.test.mjs server/markerOverviewRepository.test.mjs` for contract coverage, and the fixture browser suite for save recovery and Overview retry behavior. CI includes all three checks; PostgreSQL integration coverage verifies the real marker projection.
