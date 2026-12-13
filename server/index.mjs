import {registerMaintenanceWindowRoutes} from './routes/maintenanceWindowRoutes.mjs';
import {startMaintenanceNotificationWorker} from './maintenanceEmail.mjs';
import { startCloudflareAccessSyncWorker } from "./cloudflareAccessSync.mjs";
import { registerCemeteryRulesRoutes } from "./routes/cemeteryRulesRoutes.mjs";
import { getHeadstoneOverview } from "./markerOverviewRepository.mjs";
import express from "express";
import { registerAccessRequestRoutes } from "./routes/accessRequestRoutes.mjs";
import { registerCemeteryMembershipRoutes } from "./routes/cemeteryMembershipRoutes.mjs";
import { registerMaintenanceTaskRoutes } from "./routes/maintenanceTaskRoutes.mjs";
import { registerRecordExportRoutes } from "./routes/recordExportRoutes.mjs";
import { registerRecordRecoveryRoutes } from "./routes/recordRecoveryRoutes.mjs";
import { registerCemeteryOnboardingRoutes } from "./routes/cemeteryOnboardingRoutes.mjs";
import { registerFieldCollectionRoutes } from "./routes/fieldCollectionRoutes.mjs";
import pg from "pg";
import { pathToFileURL } from "node:url";
import { createUser, listAssignableRoles, listRoles, listUsers, updateUser } from "./adminRepository.mjs";
import { getAuditRetentionPolicy, listAuditEvents, updateAuditRetentionPolicy } from "./auditRepository.mjs";
import { Auth0ProvisioningNotConfiguredError, createAuth0ManagementClient } from "./auth0Management.mjs";
import {
  bulkAddNorthHillsEntryNote,
  bulkAssignGravesitesToLot,
  bulkMarkNorthHillsReviewed,
  bulkUpdateHeadstones,
} from "./bulkEditRepository.mjs";
import { loadApiConfig } from "./config.mjs";
import { assignedEditableCemeteryIds, canEditCemetery, canManageUsers, canViewOwnershipForCemetery, requireRole } from "./auth.mjs";
import { listCemeteryAdminRecords, updateCemeteryText, updateLotText, updateSectionText } from "./cemeteryAdminRepository.mjs";
import { listDataQualityDashboard } from "./dataQualityRepository.mjs";
import {
  createGraveFeature,
  createGraveSpace,
  createHeadstoneForGrave,
  createHeadstoneGravesiteRelationship,
  createHeadstoneRelationship,
  createMaintenanceRecord,
  createOwnershipEvent,
  getCemeteryData,
  getGraveSpace,
  getHeadstone,
  listHeadstoneLookupOptions,
  restoreGraveSpace,
  softDeleteGraveFeature,
  softDeleteGraveSpace,
  softDeleteHeadstoneRelationship,
  softDeleteHeadstoneGravesiteRelationship,
  updateBurial,
  updateGraveFeature,
  updateGraveSpace,
  updateGraveLotAssignment,
  updateHeadstone,
  updateHeadstoneRelationship,
  updateHeadstoneGravesiteRelationship,
  updateMaintenanceRecord,
  updateOwnershipParty,
  removeGravesiteOwnershipRight,
} from "./cemeteryRepository.mjs";
import { listDeedRegistryReview, updateDeedRegistryMapping } from "./deedRegistryReviewRepository.mjs";
import { findDeedRegistrySuggestions } from "./deedRegistrySuggestionRepository.mjs";
import { importGeoNamesPlace } from "./placeRepository.mjs";
import { PlaceSearchUnavailableError, searchGeoNames } from "./placeSearchService.mjs";
import {
  createDeedInvestigationCase,
  createDeedInvestigationCaseAction,
  linkDeedInvestigationCaseEntry,
  listDeedInvestigationCases,
  updateDeedInvestigationCaseAction,
  updateDeedInvestigationCase,
} from "./deedInvestigationCaseRepository.mjs";
import { createLookupRecord, listLookupRecords, updateLookupRecord } from "./lookupAdminRepository.mjs";
import { createHeadstonePhoto, mediaUploadRoot, moveMediaAssetLink, softDeleteMediaAsset } from "./mediaRepository.mjs";
import {
  deleteNorthHillsOcrEvidenceLink,
  listNorthHillsOcrReview,
  promoteNorthHillsSourceFact,
  reviewNorthHillsSourceFact,
  saveNorthHillsOcrEvidenceLink,
  updateNorthHillsOcrEntry,
} from "./northHillsOcrReviewRepository.mjs";
import {
  createSourcePersonRecord,
  listSourcePersonRecords,
  softDeleteSourcePersonRecord,
  updateSourcePersonRecord,
} from "./sourcePersonRecordRepository.mjs";
import { listReportsForUser, matchReportQuery, runReport } from "./reportsRepository.mjs";
import { searchCemetery } from "./cemeterySearch.mjs";
import {
  getSystemEventRetentionPolicy,
  listSystemEvents,
  safelyRecordSystemEvent,
  updateSystemEventRetentionPolicy,
} from "./systemEventRepository.mjs";
import { runAuditRetentionPurgeJob, runSystemEventRetentionPurgeJob } from "./retentionJobs.mjs";
import { appVersionMetadata } from "./version.mjs";
import { createApiErrorHandler } from "./apiErrorHandler.mjs";
import { registerGravesiteExceptionRoutes } from "./routes/gravesiteExceptionRoutes.mjs";
import { registerLocationPolicyRoutes } from "./routes/locationPolicyRoutes.mjs";
import { registerAdminRoutes } from "./routes/adminRoutes.mjs";
import { registerCemeteryRoutes } from "./routes/cemeteryRoutes.mjs";
import { registerMediaDownloadRoutes } from "./routes/mediaDownloadRoutes.mjs";
import { registerGravesiteDeedRoutes } from "./routes/gravesiteDeedRoutes.mjs";
import { registerMediaRoutes } from "./routes/mediaRoutes.mjs";
import { canEditLot, canEditSection, validateHeadstoneBusinessRules } from "./routes/routeBusinessRules.mjs";
import { assertCurrentSchema } from "./schemaContract.mjs";

import { createGracefulShutdown } from "./shutdown.mjs";

const { Pool } = pg;

export function createApp(config, pool) {
  const app = express();
  const versionMetadata = appVersionMetadata(config);
  const auth0ManagementClient = createAuth0ManagementClient({
    domain: config.auth.auth0.domain,
    ...config.auth.auth0.management,
  });

  const uploadRoot = mediaUploadRoot();

  const requireReader = requireRole(config.auth, pool, "reader");
  registerMediaDownloadRoutes(app, { pool, requireReader, uploadRoot });
  const requirePowerUser = requireRole(config.auth, pool, "power-user");
  const requireCemeteryAdmin = requireRole(config.auth, pool, "cemetery-admin");
  const requireAdmin = requireRole(config.auth, pool, "admin");
  registerAccessRequestRoutes(app, { pool, requireAdmin, protection: config.accessRequests });
  registerCemeteryOnboardingRoutes(app, { pool, requireAdmin, requireCemeteryAdmin, express });
  registerFieldCollectionRoutes(app, { pool, requirePowerUser, express });
  app.use(express.json());
  registerMaintenanceTaskRoutes(app, { pool, requirePowerUser });
  registerMaintenanceWindowRoutes(app, {pool,requireReader,requireAdmin,emailConfig:config.maintenanceEmail});
  registerRecordExportRoutes(app, { pool, requireReader });
  registerRecordRecoveryRoutes(app, { pool, requireCemeteryAdmin });
  registerCemeteryMembershipRoutes(app, { pool, requireCemeteryAdmin, auth0ManagementClient });
  registerCemeteryRoutes(app, {
    assignedEditableCemeteryIds, canEditCemetery, canManageUsers, canViewOwnershipForCemetery, config,
    createGraveFeature, createGraveSpace, createHeadstoneForGrave, createHeadstoneRelationship, createHeadstoneGravesiteRelationship, createMaintenanceRecord,
    createOwnershipEvent, findDeedRegistrySuggestions, getCemeteryData, getGraveSpace, getHeadstone, getHeadstoneOverview, listHeadstoneLookupOptions, removeGravesiteOwnershipRight,
    importGeoNamesPlace, PlaceSearchUnavailableError, searchGeoNames,
    listReportsForUser, matchReportQuery, pool, requireAdmin, requireCemeteryAdmin, requirePowerUser,
    requireReader, restoreGraveSpace, runReport, safelyRecordSystemEvent, searchCemetery,
    softDeleteGraveFeature, softDeleteGraveSpace, softDeleteHeadstoneRelationship, softDeleteHeadstoneGravesiteRelationship, updateBurial,
    updateGraveFeature, updateGraveSpace, updateGraveLotAssignment, updateHeadstone, updateHeadstoneRelationship, updateHeadstoneGravesiteRelationship,
    updateMaintenanceRecord, updateOwnershipParty, validateHeadstoneBusinessRules, versionMetadata,
  });

  registerMediaRoutes(app, {
    assignedEditableCemeteryIds, canEditCemetery, createHeadstonePhoto, express,
    moveMediaAssetLink, pool, requireReader, requireCemeteryAdmin, requirePowerUser, softDeleteMediaAsset, uploadRoot,
  });

  registerGravesiteDeedRoutes(app, { express, pool, requireReader, requireCemeteryAdmin, uploadRoot });
  registerLocationPolicyRoutes(app, {pool,requireCemeteryAdmin});
  registerCemeteryRulesRoutes(app, {pool,requireReader,requireCemeteryAdmin});
  registerGravesiteExceptionRoutes(app, { pool, requireCemeteryAdmin });
  registerAdminRoutes(app, {
    Auth0ProvisioningNotConfiguredError, assignedEditableCemeteryIds, auth0ManagementClient,
    bulkAddNorthHillsEntryNote, bulkAssignGravesitesToLot, bulkMarkNorthHillsReviewed,
    bulkUpdateHeadstones, canEditCemetery, canEditLot, canEditSection, config,
    createDeedInvestigationCase, createDeedInvestigationCaseAction, createLookupRecord,
    createSourcePersonRecord, createUser, deleteNorthHillsOcrEvidenceLink, getAuditRetentionPolicy,
    getSystemEventRetentionPolicy, linkDeedInvestigationCaseEntry, listAssignableRoles, listAuditEvents,
    listCemeteryAdminRecords, listDataQualityDashboard, listDeedInvestigationCases,
    listDeedRegistryReview, listLookupRecords, listNorthHillsOcrReview, listRoles,
    listSourcePersonRecords, listSystemEvents, listUsers, pool, promoteNorthHillsSourceFact,
    requireAdmin, requireCemeteryAdmin, requirePowerUser, reviewNorthHillsSourceFact,
    runAuditRetentionPurgeJob, runSystemEventRetentionPurgeJob, saveNorthHillsOcrEvidenceLink,
    softDeleteSourcePersonRecord, updateAuditRetentionPolicy, updateCemeteryText,
    updateDeedInvestigationCase, updateDeedInvestigationCaseAction, updateDeedRegistryMapping, updateLookupRecord, updateLotText,
    updateNorthHillsOcrEntry, updateSectionText, updateSourcePersonRecord,
    updateSystemEventRetentionPolicy, updateUser, versionMetadata,
  });

  app.use(createApiErrorHandler(pool, config, versionMetadata));

  return app;
}

export async function startServer(config = loadApiConfig(), pool = new Pool(config.database)) {
  let app;
  let server;
  try {
    await assertCurrentSchema(pool);
    app = createApp(config, pool);
    await new Promise((resolve, reject) => {
      server = app.listen(config.apiPort, "127.0.0.1", (error) => error ? reject(error) : resolve());
    });
  } catch (error) {
    await pool.end().catch((cleanupError) => console.error("Database pool cleanup failed:", cleanupError));
    if (error.code === "EADDRINUSE") {
      throw new Error(`Cemetery API could not start: port ${config.apiPort} is already in use. Stop the existing API process or choose a different API_PORT.`, { cause: error });
    }
    throw error;
  }
  console.log(`Cemetery API listening on http://127.0.0.1:${server.address().port} (${config.appEnv.toUpperCase()})`);
  const stopWorker = startCloudflareAccessSyncWorker(pool, config.cloudflareAccess);
  const stopMaintenanceWorker = startMaintenanceNotificationWorker(pool, config.maintenanceEmail);
  const stop = createGracefulShutdown(server, pool);
  const shutdown = () => Promise.all([stopWorker(), stopMaintenanceWorker()]).then(stop).finally(() => {
    process.off("SIGINT", onSignal);
    process.off("SIGTERM", onSignal);
  });
  const onSignal = () => {
    void shutdown().then(
      () => process.exit(0),
      (error) => { console.error(error); process.exit(1); },
    );
  };
  process.on("SIGINT", onSignal);
  process.on("SIGTERM", onSignal);

  return { app, server, shutdown };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
