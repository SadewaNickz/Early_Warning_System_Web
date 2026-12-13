export const LIGHT_RAIN = 1;
export const HEAVY_RAIN = 10;

export type AlertLimits = { talut: number; warning: number; danger: number; drizzle: number; light: number; heavy: number };
export function defaultLimits(talut: number): AlertLimits {
  return {talut, warning: Number((talut * 0.8).toFixed(2)), danger: talut, drizzle: 0, light: LIGHT_RAIN, heavy: HEAVY_RAIN};
}
export function rainCondition(mm: number | undefined, rule = defaultLimits(4.5)) {
  if (mm === undefined) return { label: 'Belum ada data', color: 'gray' };
  if (mm >= rule.heavy) return { label: 'Hujan lebat', color: 'danger' };
  if (mm >= rule.light) return { label: 'Hujan ringan', color: 'amber' };
  if (mm > 0 && mm >= rule.drizzle) return { label: 'Gerimis', color: 'green' };
  return { label: 'Tidak hujan', color: 'gray' };
}
