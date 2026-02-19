export interface ExportProgress {
  loaded: number;
  total: number;
  percent: number;
}

interface ProgressBarProps {
  progress: ExportProgress | null;
}

export function ProgressBar({ progress }: ProgressBarProps) {
  if (progress == null) return null;

  return (
    <div className="mb-4">
      <div className="flex justify-between text-sm mb-1" style={{ color: "#475569" }}>
        <span>{Math.round(progress.percent)}%</span>
        <span>
          {progress.loaded.toLocaleString()} / {progress.total.toLocaleString()} job applications
        </span>
      </div>
      <div
        className="h-2 overflow-hidden"
        style={{ backgroundColor: "#e5e7eb", borderRadius: 9999 }}
      >
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${progress.percent}%`, backgroundColor: "#f43f85", borderRadius: 9999 }}
        />
      </div>
    </div>
  );
}
