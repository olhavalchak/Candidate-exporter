import express from "express";
import cors from "cors";
import { env } from "./config/env.js";
import { TeamtailorApiClient } from "./services/teamtailor-api.client.js";
import { CsvExporter } from "./services/csv-exporter.js";
import { ExportCandidatesUseCase } from "./services/export-candidates.use-case.js";
import { createExportRoutes } from "./routes/export.routes.js";
import path from "path";
import { fileURLToPath } from "url";
import { existsSync } from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(): express.Application {
  const app = express();
  app.use(cors());

  const apiClient = new TeamtailorApiClient({
    baseUrl: env.teamtailorApiBaseUrl,
    apiKey: env.teamtailorApiKey,
  });
  const csvExporter = new CsvExporter();
  const exportUseCase = new ExportCandidatesUseCase(apiClient, csvExporter);

  app.use("/api/export", createExportRoutes(exportUseCase));

  const clientDist = path.join(__dirname, "..", "..", "client", "dist");
  app.get("/", (_req, res) => {
    const indexHtml = path.join(clientDist, "index.html");
    if (existsSync(indexHtml)) {
      res.sendFile(indexHtml);
    } else {
      res.status(200).json({
        message: "Candidate Exporter API",
        docs: "GET /api/export/candidates to download CSV. In dev open http://localhost:5173",
      });
    }
  });

  if (existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get("/{*splat}", (_req, res, next) => {
      res.sendFile(path.join(clientDist, "index.html"), (err) => {
        if (err) next();
      });
    });
  }

  return app;
}
