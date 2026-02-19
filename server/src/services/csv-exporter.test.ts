import { describe, it, expect } from "vitest";
import { CsvExporter } from "./csv-exporter.js";
import type { CandidateExportRow } from "../domain/types.js";

describe("CsvExporter", () => {
  const exporter = new CsvExporter();

  it("exports header and one row", () => {
    const rows: CandidateExportRow[] = [
      {
        candidate_id: "1",
        first_name: "John",
        last_name: "Doe",
        email: "john@example.com",
        job_application_id: "app-1",
        job_application_created_at: "2025-01-15T10:00:00Z",
      },
    ];
    const csv = exporter.export(rows);
    expect(csv).toContain("candidate_id,first_name,last_name,email,job_application_id,job_application_created_at");
    expect(csv).toContain("1,John,Doe,john@example.com,app-1,2025-01-15T10:00:00Z");
  });

  it("escapes fields containing comma", () => {
    const rows: CandidateExportRow[] = [
      {
        candidate_id: "1",
        first_name: "Jane",
        last_name: "Doe, Jr.",
        email: "jane@example.com",
        job_application_id: "app-1",
        job_application_created_at: "2025-01-15",
      },
    ];
    const csv = exporter.export(rows);
    expect(csv).toContain('"Doe, Jr."');
  });

  it("escapes double quotes", () => {
    const rows: CandidateExportRow[] = [
      {
        candidate_id: "1",
        first_name: 'Say "Hi"',
        last_name: "Doe",
        email: "a@b.com",
        job_application_id: "app-1",
        job_application_created_at: "",
      },
    ];
    const csv = exporter.export(rows);
    expect(csv).toContain('"Say ""Hi"""');
  });

  it("returns only header when rows empty", () => {
    const csv = exporter.export([]);
    expect(csv).toBe("candidate_id,first_name,last_name,email,job_application_id,job_application_created_at");
  });
});
