import type { ITeamtailorApiClient, ExportProgress } from "./teamtailor-api.interface.js";
import type { ICsvExporter } from "./csv-exporter.interface.js";

/**
 * Use case: export all candidates with job applications as CSV.
 * Depends on abstractions (D in SOLID); orchestration only.
 */
export class ExportCandidatesUseCase {
  constructor(
    private readonly apiClient: ITeamtailorApiClient,
    private readonly csvExporter: ICsvExporter
  ) {}

  async run(options?: {
    onProgress?: (progress: ExportProgress) => void;
    signal?: AbortSignal;
  }): Promise<string> {
    const rows = await this.apiClient.fetchAllCandidateExportRows(options);
    return this.csvExporter.export(rows);
  }
}
