import type { GivenNameStatus } from "../../shared/recordResponseTypes.mjs";
export type {
  GivenNameStatus,
  Person,
  VerifiedPlace,
  Burial,
} from "../../shared/recordResponseTypes.mjs";
import type { DataConfidence, DataReviewStatus } from "./common";

export type GeographicPlaceCandidate = {
  provider: "geonames";
  providerId: string;
  displayName: string;
  locality: string;
  administrativeArea: string;
  countryName: string;
  countryCode: string;
  featureClass: string;
  featureCode: string;
  latitude: number;
  longitude: number;
  authorityName: string;
  authorityIdentifier: string;
  authorityUrl: string;
};

export type PlaceSearchResponse = {
  available: boolean;
  results: GeographicPlaceCandidate[];
  message?: string;
};

export type SaveBurialInput = {
  expectedVersion?: string;
  givenNameStatus?: GivenNameStatus;
  displayName?: string;
  firstName: string;
  lastName: string;
  maidenName: string;
  namePrefix: string;
  nameSuffix: string;
  birthDate: string;
  deathDate: string;
  birthPlaceId: string;
  deathPlaceId: string;
  burialDate: string;
  intermentType: string;
  recordStatusCode: string;
  funeralHome: string;
  sourceUrl: string;
  veteran: boolean;
  militaryUnit?: string;
  militaryBranchCode: string;
  militaryRankCode: string;
  militaryWarServiceCode: string;
  militaryDecorationCodes: string[];
  militaryEnlistedDate: string;
  militaryDischargedDate: string;
  notes: string;
  dataConfidence: DataConfidence;
  reviewStatus: DataReviewStatus;
  reviewNotes: string;
  sourceConflict: boolean;
  reason?: string;
};

export type CreateBurialInput = SaveBurialInput & {
  expectedVersion: string;
  operationId: string;
  sourceOwnerId?: string;
  sourceOwnerVersion?: string;
};

export type { BurialOverviewSummary } from "../../shared/recordResponseTypes.mjs";
