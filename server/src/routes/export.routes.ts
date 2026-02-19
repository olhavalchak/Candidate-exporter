import { Router, type Request, type Response } from "express";
import type { ExportCandidatesUseCase } from "../services/export-candidates.use-case.js";
import { getCache, setCache } from "../services/export-cache.js";
import { tryAcquire, release, isExportInProgress } from "../services/export-lock.js";
import * as broadcaster from "../services/export-broadcaster.js";

export function createExportRoutes(useCase: ExportCandidatesUseCase): Router {
  const router = Router();

  /** Status: lastUpdated, hasCache, exportInProgress (only one Fetch latest at a time). */
  router.get("/status", (_req: Request, res: Response) => {
    const { lastUpdated, csv } = getCache();
    res.json({
      lastUpdated,
      hasCache: csv != null && csv.length > 0,
      exportInProgress: isExportInProgress(),
    });
  });

  /** Download cached CSV. 404 if no cache yet (use Fetch latest first). */
  router.get("/candidates", (_req: Request, res: Response) => {
    const { csv, lastUpdated } = getCache();
    if (!csv) {
      res.status(404).json({ error: "No data yet. Use Fetch latest first." });
      return;
    }
    res
      .status(200)
      .contentType("text/csv")
      .set("X-Last-Updated", lastUpdated ?? "")
      .set(
        "Content-Disposition",
        `attachment; filename="candidates-${new Date().toISOString().slice(0, 10)}.csv"`
      )
      .send(csv);
  });

  /** SSE stream: progress events then { done: true, lastUpdated }. Multiple tabs get the same stream; only one export runs. */
  router.get("/candidates/stream", async (req: Request, res: Response) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    if (!tryAcquire()) {
      broadcaster.addClient(res);
      return;
    }

    broadcaster.addClient(res);
    const controller = new AbortController();
    req.on("close", () => {
      if (!res.writableEnded) controller.abort();
    });

    try {
      const csv = await useCase.run({
        onProgress: (progress) => broadcaster.broadcast(progress),
        signal: controller.signal,
      });
      setCache(csv);
      const { lastUpdated } = getCache();
      broadcaster.broadcast({ done: true, lastUpdated });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        broadcaster.broadcast({ error: "Export aborted" });
      } else {
        broadcaster.broadcast({ error: err instanceof Error ? err.message : "Export failed" });
      }
    } finally {
      release();
      broadcaster.endAll();
    }
  });

  return router;
}
