import { apiBaseUrl } from "../config/environment";
import { authorizedFetch, jsonRequest, jsonResponse, normalizeBaseUrl } from "./apiClient";

export interface CloudflareAccessSyncStatus {
  status: "disabled" | "pending" | "failed" | "synced";
  lastError?: string;
  syncedAt?: string;
  nextAttemptAt?: string;
}
const url = () => `${normalizeBaseUrl(apiBaseUrl)}/admin/cloudflare-access-sync`;
export async function fetchCloudflareAccessSyncStatus(): Promise<CloudflareAccessSyncStatus> {
  return jsonResponse(await authorizedFetch(url()), "Cloudflare Access status");
}
export async function retryCloudflareAccessSync(): Promise<CloudflareAccessSyncStatus> {
  return jsonResponse(await authorizedFetch(`${url()}/retry`, jsonRequest("POST", {})), "Cloudflare Access retry");
}
