/**
 * One row in the exported CSV (candidate + one job application).
 * Candidates with multiple applications produce multiple rows.
 */
export interface CandidateExportRow {
  candidate_id: string;
  first_name: string;
  last_name: string;
  email: string;
  job_application_id: string;
  job_application_created_at: string;
}

/** JSON:API resource (minimal shape we need). */
export interface JsonApiResource {
  id: string;
  type: string;
  attributes: Record<string, unknown>;
  relationships?: Record<string, { data: unknown }>;
}

/** JSON:API document with data and optional included + meta (pagination totals). */
export interface JsonApiDocument<T = JsonApiResource> {
  data: T | T[];
  included?: JsonApiResource[];
  links?: {
    next?: string;
    self?: string;
  };
  meta?: {
    "record-count"?: number;
    "page-count"?: number;
  };
}
