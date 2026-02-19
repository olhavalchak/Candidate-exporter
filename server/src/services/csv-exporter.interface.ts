import type { CandidateExportRow } from "../domain/types.js";

/**
 * Converts candidate export rows into a downloadable CSV string.
 * Single responsibility: CSV formatting only.
 */
export interface ICsvExporter {
  export(rows: CandidateExportRow[]): string;
}
