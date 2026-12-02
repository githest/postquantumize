// Safe to import from client components (no database code here).
export interface ScanStats {
  total: number;
  exposedPct: number | null; // share of scans where the public key was exposed
}

export const formatCount = (n: number) =>
  n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}K` : n.toLocaleString("en-US");
