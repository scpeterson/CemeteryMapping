import { randomUUID } from "node:crypto";
import { Auth0ProvisioningError } from "./auth0Management.mjs";
import { BadRequestError, ConflictError } from "./requestValidation.mjs";
import { safelyRecordSystemEvent } from "./systemEventRepository.mjs";

const parserErrors = new Map([
  ["entity.parse.failed", [400, "Invalid request body"]],
  ["entity.too.large", [413, "Request body is too large"]],
  ["encoding.unsupported", [415, "Unsupported content encoding"]],
  ["charset.unsupported", [415, "Unsupported character encoding"]],
  ["request.aborted", [400, "Request was aborted"]],
  ["request.size.invalid", [400, "Invalid request size"]],
]);

export function createApiErrorHandler(pool, config, versionMetadata) {
  return async (error, request, response, next) => {
    if (response.headersSent) return next(error);
    if (error.constraint === "marker_identifier_format") {
      response.status(400).json({
        error:
          "Enter a marker ID: automatic numbering cannot fit this cemetery’s identifier format.",
      });
      return;
    }
    if (
      ["section_g_single_primary", "section_g_primary_marker_claims_pkey"].includes(
        error.constraint,
      )
    ) {
      response.status(409).json({
        error:
          "Location policy permits only one flat marker per gravesite (primary or spanning). Review the marker type and relationship before adding, linking, or restoring a marker.",
      });
      return;
    }
    if (error.code === "23514" && error.constraint === "trinity_marker_size") {
      response.status(409).json({ error: error.message });
      return;
    }
    const policyErrors = {
      location_policy_legacy_block:
        "Assign the canonical block reference before using this policy-controlled block.",
      location_policy_legacy_section:
        "Assign canonical section references to legacy graves before renaming this policy section.",
      location_policy_gravesites: "This location does not permit gravesites.",
      location_policy_markers: "This location permits only flat markers.",
      location_policy_capacity:
        "This location does not permit that casket and ashes combination. Check the plot’s capacity and any approved deed exception.",
    };
    if (error.code === "23514" && Object.hasOwn(policyErrors, error.constraint)) {
      response.status(409).json({ error: policyErrors[error.constraint] });
      return;
    }
    if (error.code === "23514" && error.constraint === "active_burial_reference") {
      response.status(409).json({
        error:
          "This person was merged or deleted. Reload the current record before linking evidence.",
      });
      return;
    }
    if (error instanceof ConflictError) {
      response.status(409).json({ error: error.message });
      return;
    }
    if (error instanceof BadRequestError) {
      response.status(400).json({ error: error.message });
      return;
    }
    const parserError = parserErrors.get(error.type);
    if (parserError) {
      const isPhotoUpload = /\/media-assets(?:\?|$)/u.test(
        request.originalUrl ?? request.url ?? "",
      );
      const message =
        error.type === "entity.too.large" && isPhotoUpload
          ? "This photo exceeds the 25 MB upload limit. Choose a smaller file."
          : parserError[1];
      response.status(parserError[0]).json({ error: message });
      return;
    }
    if (error instanceof URIError) {
      response.status(400).json({ error: "Invalid URL encoding" });
      return;
    }
    const referenceId = randomUUID();
    const provisioning = error instanceof Auth0ProvisioningError;
    const status = provisioning ? error.status : 500;
    console.error(`API error ${referenceId}`, error);
    if ((request.originalUrl ?? request.url) !== "/api/health") {
      await safelyRecordSystemEvent(pool, {
        eventType: "error",
        severity: "error",
        source: "api",
        status: "failed",
        message: error instanceof Error ? error.message : "Unhandled API error.",
        detail: error instanceof Error ? error.stack : String(error),
        requestMethod: request.method,
        requestPath: request.originalUrl ?? request.url,
        responseStatus: status,
        actorEmail: request.user?.email,
        actorRole: request.user?.role,
        environment: config.appEnv,
        appVersion: versionMetadata.version,
        metadata: { gitSha: versionMetadata.gitSha, referenceId },
      });
    }
    if (provisioning) {
      response.status(status).json({
        error: "Auth0 provisioning could not be completed.",
        code: error.code,
        referenceId,
      });
      return;
    }
    response.status(500).json({
      error:
        "Something went wrong on the server. Please try again. If this continues, contact an administrator.",
      referenceId,
    });
  };
}
