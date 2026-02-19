import type { CandidateExportRow } from "../domain/types.js";
import type { JsonApiDocument, JsonApiResource } from "../domain/types.js";
import { TEAMTAILOR_API_VERSION } from "../domain/constants.js";
import type { ITeamtailorApiClient } from "./teamtailor-api.interface.js";

const FALLBACK_RATE_LIMIT_WAIT_MS = 10_000; // if X-Rate-Limit-Reset is missing on 429
const PAGE_SIZE = 30;

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    const onAbort = () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    };
    if (signal) {
      if (signal.aborted) {
        clearTimeout(t);
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }
      signal.addEventListener("abort", onAbort, { once: true });
    }
  });
}

export interface TeamtailorApiClientConfig {
  baseUrl: string;
  apiKey: string;
}

/**
 * Fetches job-applications with include=candidate, then maps to CandidateExportRow.
 * Uses JSON:API pagination (links.next)
 */
export class TeamtailorApiClient implements ITeamtailorApiClient {
  constructor(private readonly config: TeamtailorApiClientConfig) {}

  async fetchAllCandidateExportRows(options?: {
    onProgress?: (progress: { loaded: number; total: number; percent: number }) => void;
    signal?: AbortSignal;
  }): Promise<CandidateExportRow[]> {
    const rows: CandidateExportRow[] = [];
    let url: string | null = `${this.config.baseUrl}/job-applications?include=candidate&page[size]=${PAGE_SIZE}`;
    let totalFromMeta: number | null = null;
    const signal = options?.signal;

    while (url) {
      if (signal?.aborted) break;

      let res = await fetch(url, {
        signal,
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          "X-Api-Version": TEAMTAILOR_API_VERSION,
          Accept: "application/vnd.api+json",
        },
      });

      while (res.status === 429) {
        if (signal?.aborted) {
          url = null;
          break;
        }
        const resetSec = res.headers.get("X-Rate-Limit-Reset");
        const waitMs = resetSec != null && !Number.isNaN(Number(resetSec))
          ? Math.max(1000, parseInt(resetSec, 10) * 1000)
          : FALLBACK_RATE_LIMIT_WAIT_MS;
        try {
          await sleep(waitMs, signal);
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") {
            url = null;
            break;
          }
          throw err;
        }
        res = await fetch(url, {
          signal,
          headers: {
            Authorization: `Bearer ${this.config.apiKey}`,
            "X-Api-Version": TEAMTAILOR_API_VERSION,
            Accept: "application/vnd.api+json",
          },
        });
      }
      if (res.status === 429) break;

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Teamtailor API error ${res.status}: ${text}`);
      }

      const doc = (await res.json()) as JsonApiDocument<JsonApiResource>;
      if (totalFromMeta === null && doc.meta?.["record-count"] != null) {
        totalFromMeta = doc.meta["record-count"];
      }
      const data = Array.isArray(doc.data) ? doc.data : [doc.data];
      const included = doc.included ?? [];

      for (const app of data) {
        if (app.type !== "job-applications") continue;
        const candidate = this.findCandidate(app, included);
        const createdAt = (app.attributes as { "created-at"?: string })["created-at"] ?? "";
        rows.push({
          candidate_id: candidate?.id ?? "",
          first_name: candidate?.firstName ?? "",
          last_name: candidate?.lastName ?? "",
          email: candidate?.email ?? "",
          job_application_id: app.id,
          job_application_created_at: createdAt,
        });
      }

      if (options?.onProgress && totalFromMeta != null) {
        const percent = Math.min(100, (rows.length / totalFromMeta) * 100);
        options.onProgress({ loaded: rows.length, total: totalFromMeta, percent });
      }

      url = doc.links?.next ?? null;
    }

    return rows;
  }

  private findCandidate(
    application: JsonApiResource,
    included: JsonApiResource[]
  ): { id: string; firstName: string; lastName: string; email: string } | null {
    const rel = application.relationships?.candidate?.data;
    if (!rel || typeof rel !== "object" || !("id" in rel)) return null;
    const candidateId = (rel as { id: string }).id;
    const candidate = included.find(
      (r) => r.type === "candidates" && r.id === candidateId
    );
    if (!candidate?.attributes) return null;
    const attrs = candidate.attributes as Record<string, unknown>;
    return {
      id: candidate.id,
      firstName: String(attrs["first-name"] ?? ""),
      lastName: String(attrs["last-name"] ?? ""),
      email: String(attrs["email"] ?? ""),
    };
  }
}
