/**
 * Generate a non-cryptographic but well-distributed id, suitable for
 * client-side records.
 */
export const uid = (prefix = "sub"): string => {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
  return `${prefix}_${rand.replace(/-/g, "").slice(0, 12)}`;
};

export const cn = (...parts: (string | false | null | undefined)[]): string =>
  parts.filter(Boolean).join(" ");

export const clamp = (n: number, min: number, max: number): number =>
  Math.min(Math.max(n, min), max);

export const round2 = (n: number): number => Math.round(n * 100) / 100;
