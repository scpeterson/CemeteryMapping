import { getCloudflareAccessSyncStatus, retryCloudflareAccessSync } from "../cloudflareAccessSync.mjs";
import { listUserActivity } from "../profileRepository.mjs";
import { selectUserById } from "../adminRepository.mjs";
import { validateExpectedVersion } from "../recordVersions.mjs";

export function registerAdminUserRoutes(app, context) {
  app.get("/api/admin/cloudflare-access-sync", context.requireAdmin, async (_request, response, next) => {
    try { response.set("Cache-Control", "no-store").json(await getCloudflareAccessSyncStatus(context.pool, context.config?.cloudflareAccess)); }
    catch (error) { next(error); }
  });
  app.post("/api/admin/cloudflare-access-sync/retry", context.requireAdmin, async (request, response, next) => {
    try { response.set("Cache-Control", "no-store").status(202).json(await retryCloudflareAccessSync(context.pool, context.config?.cloudflareAccess, request.user)); }
    catch (error) { next(error); }
  });
  const {
    Auth0ProvisioningNotConfiguredError, auth0ManagementClient, createUser, listAssignableRoles,
    listRoles, listUsers, pool, requireAdmin, updateUser, validateAdminUserPayload,
    validateAuth0UserResolutionPayload, validateUuid,
  } = context;
      app.get("/api/admin/roles", requireAdmin, async (_request, response, next) => {
        try {
          response.json(await listRoles(pool));
        } catch (error) {
          next(error);
        }
      });
    
      app.get("/api/admin/users", requireAdmin, async (request, response, next) => {
        try {
          response.json(await listUsers(pool, request.query));
        } catch (error) {
          next(error);
        }
      });
    
      app.get("/api/admin/users/:id/activity", requireAdmin, async (request, response, next) => {
        try { response.json(await listUserActivity(pool, validateUuid(request.params.id, "User id"))); } catch (error) { next(error); }
      });
      app.post("/api/admin/auth0-users/resolve", requireAdmin, async (request, response, next) => {
        try {
          const user = validateAuth0UserResolutionPayload(request.body);
          response.json(await auth0ManagementClient.resolveOrCreateUser(user));
        } catch (error) {
          if (error instanceof Auth0ProvisioningNotConfiguredError) {
            response.status(400).json({ error: error.message });
            return;
          }
          next(error);
        }
      });
    
      app.post("/api/admin/users", requireAdmin, async (request, response, next) => {
        try {
          const roles = await listAssignableRoles(pool);
          const user = validateAdminUserPayload(request.body, roles);
          response.status(201).json(await createUser(pool, { ...user, actorUser: request.user }));
        } catch (error) {
          next(error);
        }
      });
    
      app.get("/api/admin/users/:id",requireAdmin,async(request,response,next)=>{
        try{const record=await selectUserById(pool,validateUuid(request.params.id,"User"));
          if(!record)return response.status(404).json({error:"User not found."});
          response.json(record);
        }catch(error){next(error);}
      });
      app.put("/api/admin/users/:id", requireAdmin, async (request, response, next) => {
        try {
          const id = validateUuid(request.params.id, "User id");
          const expectedVersion=validateExpectedVersion(request.body?.expectedVersion);
          const roles = await listAssignableRoles(pool);
          const user = validateAdminUserPayload(request.body, roles);
          user.expectedVersion=expectedVersion;
          const updated = await updateUser(pool, id, { ...user, actorUser: request.user });
          if (!updated) {
            response.status(404).json({ error: "User not found" });
            return;
          }
          response.json(updated);
        } catch (error) {
          next(error);
        }
      });
    
}
