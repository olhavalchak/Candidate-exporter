import { useState, useCallback, useEffect, useRef } from "react";
import type { ExportProgress } from "../components/ProgressBar";

const API_BASE = "/api";

type StatusData = {
  lastUpdated: string | null;
  hasCache: boolean;
  exportInProgress?: boolean;
};

export function useExport() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<ExportProgress | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [hasCache, setHasCache] = useState(false);
  const [exportInProgress, setExportInProgress] = useState(false);
  const onFetchDoneRef = useRef<(() => void) | null>(null);
  const initialStatusLoadedRef = useRef(false);

  const loadStatus = useCallback(async (): Promise<StatusData | null> => {
    try {
      const res = await fetch(`${API_BASE}/export/status`);
      if (res.ok) {
        const data = (await res.json()) as StatusData;
        setLastUpdated(data.lastUpdated ?? null);
        setHasCache(data.hasCache ?? false);
        setExportInProgress(data.exportInProgress ?? false);
        return data;
      }
    } catch {
      setHasCache(false);
    }
    return null;
  }, []);

  useEffect(() => {
    if (initialStatusLoadedRef.current) return;
    initialStatusLoadedRef.current = true;
    loadStatus();
  }, [loadStatus]);

  const performDownload = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/export/candidates`);
      if (!res.ok) {
        if (res.status === 404) {
          setHasCache(false);
          setError("No data yet. Use Fetch latest first.");
        } else {
          const data = await res.json().catch(() => ({}));
          setError((data as { error?: string }).error ?? `HTTP ${res.status}`);
        }
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `candidates-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed");
    }
  }, []);

  const handleFetchLatest = useCallback(() => {
    setError(null);
    setProgress(null);
    setLoading(true);
    setExportInProgress(true);

    const es = new EventSource(`${API_BASE}/export/candidates/stream`);

    es.onmessage = (event) => {
      const data = JSON.parse(event.data) as ExportProgress & {
        done?: boolean;
        lastUpdated?: string;
        error?: string;
      };
      if (data.error) {
        setError(data.error);
        es.close();
        setLoading(false);
        setProgress(null);
        setExportInProgress(false);
        onFetchDoneRef.current = null;
        return;
      }
      if (data.done && data.lastUpdated != null) {
        es.close();
        setLastUpdated(data.lastUpdated);
        setHasCache(true);
        setExportInProgress(false);
        setLoading(false);
        setProgress(null);
        const runAfter = onFetchDoneRef.current;
        onFetchDoneRef.current = null;
        loadStatus();
        if (runAfter) runAfter();
        return;
      }
      if (typeof data.percent === "number") {
        setProgress({ loaded: data.loaded, total: data.total, percent: data.percent });
      }
    };

    es.onerror = async () => {
      es.close();
      setLoading(false);
      setProgress(null);
      setExportInProgress(false);
      onFetchDoneRef.current = null;
      const data = await loadStatus();
      setError(
        data?.exportInProgress
          ? "Export already in progress (maybe in another tab). Try again later."
          : "Connection failed"
      );
    };
  }, [loadStatus]);

  const handleDownloadCsv = useCallback(() => {
    if (hasCache) {
      void performDownload();
      return;
    }
    onFetchDoneRef.current = () => {
      void performDownload();
    };
    handleFetchLatest();
  }, [hasCache, performDownload, handleFetchLatest]);

  /** Export latest (SSE) and auto-download CSV when done. */
  const handleExportLatestVersion = useCallback(() => {
    onFetchDoneRef.current = () => {
      void performDownload();
    };
    handleFetchLatest();
  }, [performDownload, handleFetchLatest]);

  return {
    loading,
    error,
    progress,
    lastUpdated,
    hasCache,
    exportInProgress,
    loadStatus,
    handleFetchLatest,
    handleDownloadCsv,
    handleExportLatestVersion,
  };
}
