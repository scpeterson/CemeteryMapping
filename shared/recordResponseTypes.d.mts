// Canonical wire types shared by browser and server response validation.
export type DataConfidence = "unknown" | "low" | "medium" | "high";

export type DataReviewStatus = "unreviewed" | "needs_review" | "reviewed" | "conflict";

export type LookupOption = {
  id: string;
  code: string;
  label: string;
};

export type GivenNameStatus = "recorded" | "unknown" | "no_given_name";

export type Person = {
  givenNameStatus?: GivenNameStatus;
  displayName?: string;
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  maidenName?: string;
  namePrefix?: string;
  nameSuffix?: string;
  birthDate?: string;
  deathDate?: string;
};

export type VerifiedPlace = {
  id: string;
  displayName: string;
  locality: string;
  administrativeArea: string;
  countryName: string;
  countryCode: string;
  authorityName: string;
  authorityIdentifier: string;
  authorityUrl: string;
  verificationStatus: "verified" | "pending" | "rejected";
};

export type Burial = {
  version?: string;
  id: string;
  person: Person;
  burialDate?: string;
  birthPlace?: VerifiedPlace;
  deathPlace?: VerifiedPlace;
  recordStatusCode?: string;
  recordStatusLabel?: string;
  intermentType?: string;
  intermentTypeLabel?: string;
  funeralHome?: string;
  sourceUrl?: string;
  veteran: boolean;
  militaryUnit?: string;
  militaryBranchCode?: string;
  militaryBranch?: string;
  militaryRankCode?: string;
  militaryRank?: string;
  militaryRankAbbreviation?: string;
  militaryRankPayGrade?: string;
  militaryWarServiceCode?: string;
  militaryWars?: string;
  militaryDecorations?: LookupOption[];
  militaryEnlistedDate?: string;
  militaryDischargedDate?: string;
  recordNotes?: string;
  dataConfidence?: DataConfidence;
  reviewStatus?: DataReviewStatus;
  reviewNotes?: string;
  sourceConflict?: boolean;
  reviewedBy?: string;
  reviewedAt?: string;
  notes?: string;
  auditEventId?: string;
  nhgInclusion?: "listed" | "not_listed" | "not_checked" | "unclear";
};

export type BurialOverviewSummary = Pick<
  Burial,
  "id" | "person" | "recordStatusCode" | "recordStatusLabel"
>;
export type OwnerOverviewSummary = {
  id: string;
  displayName: string;
  firstName: string;
  lastName: string;
};
export type GraveOverviewSummary = {
  id: string;
  cemeteryId: string;
  burials: BurialOverviewSummary[];
  owners: OwnerOverviewSummary[];
  currentOwnerIds: string[];
};
