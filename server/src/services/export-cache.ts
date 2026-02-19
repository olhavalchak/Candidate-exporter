/** In-memory cache of the last successful export (CSV + when it was fetched from API). */
let cachedCsv: string | null = null;
let lastUpdated: string | null = null;

export function getCache(): { csv: string | null; lastUpdated: string | null } {
  return { csv: cachedCsv, lastUpdated };
}

export function setCache(csv: string): void {
  cachedCsv = csv;
  lastUpdated = new Date().toISOString();
}
