import type { CandidateExportRow } from "../domain/types.js";
import { CSV_HEADERS } from "../domain/constants.js";
import type { ICsvExporter } from "./csv-exporter.interface.js";

/**
 * Builds a CSV string from candidate export rows.
 * Escapes quotes and wraps fields containing comma/newline in double quotes.
 */
export class CsvExporter implements ICsvExporter {
  export(rows: CandidateExportRow[]): string {
    const headerLine = CSV_HEADERS.join(",");
    const dataLines = rows.map((row) =>
      CSV_HEADERS.map((h) => this.escapeCsvField(String(row[h] ?? ""))).join(",")
    );
    return [headerLine, ...dataLines].join("\n");
  }

  private escapeCsvField(value: string): string {
    const needsQuotes = /[",\n\r]/.test(value);
    if (!needsQuotes) return value;
    return `"${value.replace(/"/g, '""')}"`;
  }
}
