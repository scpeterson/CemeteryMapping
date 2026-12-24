import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { validateCreateGraveSpacePayload as validate } from "./routes/cemeteryRouteValidation.mjs";
import { BadRequestError } from "./requestValidation.mjs";

test("gravesite creation rejects ambiguous placement and missing retry identifiers", () => {
  const point = { latitude: 40, longitude: -80 };
  const base = { ...point, operationId: randomUUID() };
  const monumentId = randomUUID();
  for (const invalid of [
    point,
    { ...base, operationId: "invalid" },
    { ...base, anchorMode: "monument" },
    { ...base, monumentId },
    { ...base, createMonument: true },
    { ...base, anchorMode: "monument", createMonument: "true" },
    { ...base, anchorMode: "monument", createMonument: true, monumentId },
    { ...base, anchorMode: "monument", monumentId: "-".repeat(36) },
    { operationId: randomUUID(), anchorMode: "monument", createMonument: true },
  ])
    assert.throws(() => validate(invalid), BadRequestError);
});
