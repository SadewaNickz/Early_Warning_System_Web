export const LIGHT_RAIN = 1;
export const HEAVY_RAIN = 10;

export function rainCondition(mm: number | undefined) {
  if (mm === undefined) return { label: 'Belum ada data', color: 'gray' };
  if (mm >= HEAVY_RAIN) return { label: 'Hujan lebat', color: 'danger' };
  if (mm >= LIGHT_RAIN) return { label: 'Hujan ringan', color: 'amber' };
  if (mm > 0) return { label: 'Gerimis', color: 'green' };
  return { label: 'Tidak hujan', color: 'gray' };
}
