import type {
  Person,
  Burial,
  BurialOverviewSummary,
  GraveOverviewSummary,
} from "./recordResponseTypes.mjs";
export class ResponseContractError extends Error {
  constructor(path: string);
  readonly path: string;
}
export function parsePerson(value: unknown, path?: string): Person;
export function parseBurialOverview(value: unknown, path?: string): BurialOverviewSummary;
export function parseBurialResponse(value: unknown, path?: string): Burial;
export function parseMarkerOverviewResponse(value: unknown): GraveOverviewSummary[];
