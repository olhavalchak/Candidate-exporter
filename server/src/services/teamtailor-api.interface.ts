import type { CandidateExportRow } from "../domain/types.js";

/**
 * Fetches candidate + job application data from an external API.
 * Abstraction allows swapping implementation (e.g. real API vs mock in tests).
 */
export interface ExportProgress {
  loaded: number;
  total: number;
  percent: number;
}

export interface ITeamtailorApiClient {
  /** Returns all candidate–application rows, following pagination. Optional onProgress, signal to abort and exit loops. */
  fetchAllCandidateExportRows(options?: {
    onProgress?: (progress: ExportProgress) => void;
    signal?: AbortSignal;
  }): Promise<CandidateExportRow[]>;
}
