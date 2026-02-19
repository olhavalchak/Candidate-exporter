/** Only one "Fetch latest" (stream) can run at a time. */
let exportInProgress = false;

export function isExportInProgress(): boolean {
  return exportInProgress;
}

export function tryAcquire(): boolean {
  if (exportInProgress) return false;
  exportInProgress = true;
  return true;
}

export function release(): void {
  exportInProgress = false;
}
