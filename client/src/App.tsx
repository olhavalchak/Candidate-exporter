import { ProgressBar } from "./components/ProgressBar";
import { formatLastUpdated } from "./utils/format";
import { useExport } from "./hooks/useExport";

export default function App() {
  const {
    loading,
    error,
    progress,
    lastUpdated,
    handleDownloadCsv,
    handleExportLatestVersion,
  } = useExport();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ backgroundColor: "#ffc8dc" }}>
      <div className="w-full max-w-md rounded-2xl bg-white shadow-lg border border-slate-200 p-8">
        <h1 className="text-2xl font-semibold text-slate-800 mb-2">
          Candidate Exporter
        </h1>
        <p className="text-slate-600 text-sm mb-4">
          Download all candidates and their job applications from Teamtailor as
          CSV.
        </p>
        {error && (
          <p className="mb-4 text-red-600 text-sm" role="alert">
            {error}
          </p>
        )}
        <div className="flex flex-col gap-3 mb-4">
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={loading}
            className="gradient-button secondary w-full py-3"
          >
            Download CSV
          </button>
        </div>
        <ProgressBar progress={progress} />
        <div className="flex items-center justify-between gap-4 mt-4 text-slate-500 text-sm">
          <span>
            Last updated at: <strong>{formatLastUpdated(lastUpdated)}</strong>
          </span>
          <button
            type="button"
            onClick={handleExportLatestVersion}
            disabled={loading}
            className="text-slate-500 text-sm underline cursor-pointer hover:text-slate-700 focus:outline-none focus:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed shrink-0"
          >
            Export latest version
          </button>
        </div>
      </div>
    </div>
  );
}
