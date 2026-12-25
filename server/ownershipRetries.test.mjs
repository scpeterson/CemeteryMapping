import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { registerGraveRoutes } from "./routes/graveRoutes.mjs";
import { validateOwnershipEventPayload } from "./routes/cemeteryRouteValidation.mjs";
import { validateUuid } from "./inputValidation.mjs";
import { BadRequestError } from "./requestValidation.mjs";

test("only new ownership events require a request ID and edits still use their revision", async () => {
  let post, patch;
  const writes = [];
  const cemeteryId = randomUUID(),
    eventId = randomUUID(),
    operationId = randomUUID();
  const user = { subject: "fixture", role: "admin" };
  registerGraveRoutes(
    {
      get() {},
      delete() {},
      post(path, ...handlers) {
        if (path.endsWith("/ownership-events")) post = handlers.at(-1);
      },
      patch(path, ...handlers) {
        if (path.endsWith("/ownership-events/:eventId")) patch = handlers.at(-1);
      },
    },
    {
      validateUuid,
      validateOwnershipEventPayload,
      validateCemeteryId: (value) => value,
      validateGraveSpaceId: (value) => value,
      canEditCemetery: () => true,
      createOwnershipEvent: async (_pool, _cemetery, _grave, _event, options) => {
        writes.push(options);
        return { id: eventId };
      },
    },
  );
  const request = {
    user,
    params: { cemeteryId, id: "A-1", eventId },
    body: { owners: [{ firstName: "Jane" }], eventType: "deed", targetScope: "selected_gravesite" },
  };
  const response = {
    status(code) {
      assert.equal(code, 201);
      return this;
    },
    json(body) {
      assert.deepEqual(body, { id: eventId });
    },
  };
  const fail = (error) => {
    throw error;
  };
  for (const invalid of [undefined, "", "invalid"]) {
    await assert.rejects(
      post({ ...request, body: { ...request.body, operationId: invalid } }, response, fail),
      BadRequestError,
    );
  }
  assert.equal(writes.length, 0);
  await post({ ...request, body: { ...request.body, operationId } }, response, fail);
  assert.equal(writes[0].operationId, operationId);
  assert.equal(writes[0].actorUser, user);
  const expectedRevision = "a".repeat(64);
  await patch({ ...request, body: { ...request.body, expectedRevision } }, response, fail);
  assert.equal(writes[1].operationId, undefined);
  assert.equal(writes[1].editingEventId, eventId);
  assert.equal(writes[1].expectedRevision, expectedRevision);
});
