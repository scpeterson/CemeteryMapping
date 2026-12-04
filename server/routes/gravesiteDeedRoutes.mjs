import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { extractDeedText } from "../deeds/extractPdf.mjs";
import { suggestDeedOwnership } from "../deeds/ownershipSuggestions.mjs";
import { setAuditContext, withAuditContext } from "../auditContext.mjs";
import { canViewOwnershipForCemetery } from "../auth.mjs";
import { optionalText, validateUuid } from "../inputValidation.mjs";
import { canManagePolicy } from "../locationPolicyAdministration.mjs";
import { stageMediaFile } from "../media/uploadStorage.mjs";
import { BadRequestError } from "../requestValidation.mjs";

const collection = "/api/cemeteries/:cemeteryId/grave-spaces/:id/deeds";
const deedFields = `asset.id, asset.original_filename AS filename, asset.storage_key,
  COALESCE((SELECT json_agg(json_build_object('id', g.id, 'label', g.gravesite_id) ORDER BY g.gravesite_id)
    FROM gravesite_media_assets AS links JOIN gravesites AS g ON g.id = links.gravesite_uuid
    WHERE links.media_asset_id = asset.id AND g.cemetery_id = asset.cemetery_id
      AND g.deleted_at IS NULL AND links.deleted_at IS NULL AND links.status = 'linked'), '[]'::json) AS "appliesTo"`;
const deedAssetFilter = `asset.deleted_at IS NULL AND asset.status = 'linked'
    AND asset.asset_type = 'document' AND asset.content_type = 'application/pdf'
    AND asset.file_url LIKE '/api/cemeteries/%/grave-spaces/%/deeds/%'`;
const deedQuery = `
  SELECT ${deedFields}
  FROM gravesites AS grave
  JOIN gravesite_media_assets AS link ON link.gravesite_uuid = grave.id
  JOIN media_assets AS asset ON asset.id = link.media_asset_id AND asset.cemetery_id = grave.cemetery_id
  WHERE grave.cemetery_id = $1 AND grave.id = $2 AND grave.deleted_at IS NULL
    AND link.deleted_at IS NULL AND link.status = 'linked'
    AND ${deedAssetFilter}
`;

export async function hasGravesiteDeed(pool, cemeteryId, graveId) {
  const { rows } = await pool.query(`${deedQuery} LIMIT 1`, [cemeteryId, graveId]);
  return rows.length > 0;
}

export function canUploadGravesiteDeed(user, cemeteryId) {
  return Boolean(user?.id && canViewOwnershipForCemetery(user, cemeteryId) && canManagePolicy(user, { cemeteryId }));
}

export function validateDeedUpload(filename, bytes) {
  const name = optionalText(filename, "Deed filename", 255);
  if (!name || !/^[^/\\\p{Cc}]+\.pdf$/iu.test(name) || !Buffer.isBuffer(bytes)
      || !/^%PDF-\d\.\d(?:[\t ]|\r|\n)/u.test(bytes.subarray(0, 10).toString("latin1"))
      || !/%%EOF\s*$/u.test(bytes.subarray(-1024).toString("latin1"))) {
    throw new BadRequestError("Choose a PDF deed file.");
  }
  return name;
}

async function storeDeed(pool, uploadRoot, cemeteryId, graveId, filename, bytes, user) {
  const client = await pool.connect();
  const id = randomUUID();
  const storageKey = `${id}.pdf`;
  let staged;
  let commitAttempted = false;
  try {
    await client.query("BEGIN");
    const grave = await client.query(
      "SELECT id, gravesite_id FROM gravesites WHERE cemetery_id = $1 AND id = $2 AND deleted_at IS NULL FOR UPDATE",
      [cemeteryId, graveId],
    );
    if (!grave.rows.length) {
      await client.query("ROLLBACK");
      return;
    }
    await setAuditContext(client, { actorUser: user, reason: "Gravesite deed upload" });
    staged = await stageMediaFile(uploadRoot, storageKey, bytes);
    await client.query(`
      INSERT INTO media_assets (id, cemetery_id, asset_type, storage_key, file_url, original_filename,
        content_type, byte_size, captured_by_app_user_id)
      VALUES ($1, $2, 'document', $3, $4, $5, 'application/pdf', $6, $7)
    `, [id, cemeteryId, storageKey, `/api/cemeteries/${cemeteryId}/grave-spaces/${graveId}/deeds/${id}`, filename, bytes.length, user.id]);
    await client.query(`
      INSERT INTO gravesite_media_assets (media_asset_id, gravesite_uuid, linked_by_app_user_id)
      VALUES ($1, $2, $3)
    `, [id, graveId, user.id]);
    await staged.publish();
    commitAttempted = true;
    await client.query("COMMIT");
    return { id, filename, appliesTo: [{ id: graveId, label: grave.rows[0].gravesite_id }] };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    if (!commitAttempted) await staged?.discard();
    throw error;
  } finally {
    client.release();
  }
}

// Linking changes only the document association, never ownership or policy exceptions.
export async function changeGravesiteDeedLink(pool, { cemeteryId, graveId, deedId, user, remove = false, source = "api" }) {
  if (!canUploadGravesiteDeed(user, cemeteryId)) throw new Error("Forbidden");
  return withAuditContext(pool, { actorUser: user, source, reason: remove ? "Unlink gravesite deed" : "Link existing gravesite deed" }, async (client, rollback) => {
    const grave = await client.query("SELECT id FROM gravesites WHERE cemetery_id = $1 AND id = $2 AND deleted_at IS NULL FOR UPDATE", [cemeteryId, graveId]);
    if (!grave.rows.length) return rollback(false);
    const asset = await client.query(`SELECT asset.id FROM media_assets AS asset
      WHERE asset.cemetery_id = $1 AND asset.id = $2 AND ${deedAssetFilter} FOR UPDATE`, [cemeteryId, deedId]);
    if (!asset.rows.length) return rollback(false);
    if (remove) {
      await client.query(`UPDATE gravesite_media_assets SET deleted_at = now(), deleted_by = $3,
        delete_reason = 'Removed from this gravesite'
        WHERE media_asset_id = $1 AND gravesite_uuid = $2 AND deleted_at IS NULL`, [deedId, graveId, user.id]);
    } else {
      await client.query(`INSERT INTO gravesite_media_assets (media_asset_id, gravesite_uuid, linked_by_app_user_id)
        VALUES ($1, $2, $3) ON CONFLICT (media_asset_id, gravesite_uuid) DO UPDATE
        SET deleted_at = NULL, deleted_by = NULL, delete_reason = NULL, status = 'linked',
          linked_by_app_user_id = EXCLUDED.linked_by_app_user_id, linked_at = now()
        WHERE gravesite_media_assets.deleted_at IS NOT NULL OR gravesite_media_assets.status <> 'linked'`, [deedId, graveId, user.id]);
    }
    return true;
  });
}

export function registerGravesiteDeedRoutes(app, { express, pool, requireReader, requireCemeteryAdmin, uploadRoot, extractText = extractDeedText }) {
  function authorize(permission) {
    return (request, response, next) => {
      try {
        const cemeteryId = validateUuid(request.params.cemeteryId, "Cemetery");
        if (!permission(request.user, cemeteryId)) {
          response.status(403).json({ error: "Forbidden" });
          return;
        }
        response.locals.deedScope = [cemeteryId, validateUuid(request.params.id, "Gravesite")];
        response.set("Cache-Control", "private, no-store");
        next();
      } catch (error) {
        next(error);
      }
    };
  }

  const canRead = authorize(canViewOwnershipForCemetery);
  app.get(collection, requireReader, canRead, async (_request, response, next) => {
    try {
      const { rows } = await pool.query(`${deedQuery} ORDER BY asset.uploaded_at DESC, asset.id`, response.locals.deedScope);
      response.json(rows.map(({ id, filename, appliesTo }) => ({ id, filename, appliesTo })));
    } catch (error) {
      next(error);
    }
  });

  // Only editors can browse other deeds in this cemetery, including unlinked deeds.
  app.get(`${collection}/available`, requireCemeteryAdmin, authorize(canUploadGravesiteDeed), async (_request, response, next) => {
    try {
      const [cemeteryId, graveId] = response.locals.deedScope;
      const { rows } = await pool.query(`SELECT ${deedFields} FROM media_assets AS asset
        WHERE asset.cemetery_id = $1 AND ${deedAssetFilter}
          AND EXISTS (SELECT 1 FROM gravesites WHERE cemetery_id = $1 AND id = $2 AND deleted_at IS NULL)
        ORDER BY asset.uploaded_at DESC, asset.id`, [cemeteryId, graveId]);
      response.json(rows.map(({ id, filename, appliesTo }) => ({ id, filename, appliesTo })));
    } catch (error) { next(error); }
  });

  for (const method of ["post", "delete"]) {
    app[method](`${collection}/:deedId/link`, requireCemeteryAdmin, authorize(canUploadGravesiteDeed), async (request, response, next) => {
      try {
        const [cemeteryId, graveId] = response.locals.deedScope;
        const deedId = validateUuid(request.params.deedId, "Deed");
        const changed = await changeGravesiteDeedLink(pool, { cemeteryId, graveId, deedId, user: request.user, remove: method === "delete" });
        if (!changed) return response.status(404).json({ error: "Gravesite or deed not found" });
        response.json({ linked: method === "post" });
      } catch (error) { next(error); }
    });
  }

  // Read-only extraction requires the same scoped ownership access as the PDF itself.
  app.post(`${collection}/:deedId/review`, requireReader, canRead, async (request, response, next) => {
    const controller = new AbortController();
    const cancel = () => { if (!response.writableEnded) controller.abort(); };
    response.once("close", cancel);
    try {
      const id = validateUuid(request.params.deedId, "Deed");
      const { rows: [deed] } = await pool.query(`${deedQuery} AND asset.id = $3`, [...response.locals.deedScope, id]);
      if (!deed || !/^[0-9a-f-]{36}\.pdf$/iu.test(deed.storage_key)) return response.status(404).json({ error: "Deed not found" });
      const extracted = await extractText(join(uploadRoot, deed.storage_key), { signal: controller.signal });
      if (controller.signal.aborted) return;
      response.json({ deedId: deed.id, filename: deed.filename, appliesTo: deed.appliesTo ?? [],
        method: extracted.method, pages: extracted.pages, ...suggestDeedOwnership(extracted.text) });
    } catch (error) { if (!controller.signal.aborted) next(error); }
    finally { response.off("close", cancel); }
  });

  app.get(`${collection}/:deedId`, requireReader, canRead, async (request, response, next) => {
    try {
      const id = validateUuid(request.params.deedId, "Deed");
      const { rows: [deed] } = await pool.query(`${deedQuery} AND asset.id = $3`, [...response.locals.deedScope, id]);
      if (!deed || !/^[0-9a-f-]{36}\.pdf$/iu.test(deed.storage_key)) {
        response.status(404).json({ error: "Deed not found" });
        return;
      }
      response.set("X-Content-Type-Options", "nosniff");
      response.download(deed.storage_key, deed.filename, { root: uploadRoot, cacheControl: false }, (error) => {
        if (error) next(error);
      });
    } catch (error) {
      next(error);
    }
  });

  app.post(collection, requireCemeteryAdmin, authorize(canUploadGravesiteDeed),
    express.raw({ type: "application/pdf", limit: "25mb" }), async (request, response, next) => {
      try {
        const filename = validateDeedUpload(request.query.filename, request.body);
        const [cemeteryId, graveId] = response.locals.deedScope;
        const deed = await storeDeed(pool, uploadRoot, cemeteryId, graveId, filename, request.body, request.user);
        if (!deed) {
          response.status(404).json({ error: "Gravesite not found" });
          return;
        }
        response.status(201).json(deed);
      } catch (error) {
        next(error);
      }
    });
}
