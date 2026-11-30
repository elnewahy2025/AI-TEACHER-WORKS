export function maskSecret(value: string): string {
  const suffix = value.slice(-4);
  return `••••${suffix}`;
}
