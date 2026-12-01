export function isDriveAuthError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const status = (error as { code?: number; status?: number }).code ?? (error as { status?: number }).status;
  return status === 401 || status === 403;
}

export function isDriveMissingError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const status = (error as { code?: number; status?: number }).code ?? (error as { status?: number }).status;
  return status === 404;
}
