import type { Response } from "express";

/** SSE broadcaster: one export runs, multiple clients receive the same progress and done. */
const clients = new Set<Response>();
let lastProgress: object | null = null;

export function addClient(res: Response): void {
  clients.add(res);
  if (lastProgress != null) {
    try {
      if (!res.writableEnded) res.write(`data: ${JSON.stringify(lastProgress)}\n\n`);
    } catch {
      clients.delete(res);
    }
  }
  res.on("close", () => {
    clients.delete(res);
  });
}

export function removeClient(res: Response): void {
  clients.delete(res);
}

export function broadcast(data: object): void {
  if ("done" in data) {
    lastProgress = null;
  } else if ("percent" in data && typeof (data as { percent?: number }).percent === "number") {
    lastProgress = data;
  }
  for (const res of clients) {
    try {
      if (!res.writableEnded) res.write(`data: ${JSON.stringify(data)}\n\n`);
    } catch {
      clients.delete(res);
    }
  }
}

export function endAll(): void {
  lastProgress = null;
  const list = [...clients];
  clients.clear();
  for (const res of list) {
    try {
      if (!res.writableEnded) res.end();
    } catch {
      // ignore
    }
  }
}
