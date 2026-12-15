export type {
  DataConfidence,
  DataReviewStatus,
  LookupOption,
} from "../../shared/recordResponseTypes.mjs";
export type AppRoleName = "reader" | "power-user" | "cemetery-admin" | "admin";

export type AreaGeometry = GeoJSON.Polygon | GeoJSON.MultiPolygon;

export type GeometryType = "evidence" | "operational" | "schematic";

export type GeometryConfidence =
  "gps" | "surveyed" | "reviewed" | "estimated" | "draft" | "unknown";

export type AppVersion = {
  version: string;
  gitSha: string;
  buildTime: string;
  environment: string;
};
