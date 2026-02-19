import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..", "..", "..");
config({ path: path.join(rootDir, ".env") });

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value == null || value === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optionalEnv(name: string, defaultValue: string): string {
  return process.env[name] ?? defaultValue;
}

export const env = {
  port: Number(optionalEnv("PORT", "5001")),
  teamtailorApiKey: requireEnv("TEAMTAILOR_API_KEY"),
  teamtailorApiBaseUrl: optionalEnv(
    "TEAMTAILOR_API_BASE_URL",
    "https://api.teamtailor.com/v1"
  ),
} as const;
