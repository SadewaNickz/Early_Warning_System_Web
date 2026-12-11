export interface WaterReading {
  id: number;
  timestamp: string;
  water_level: number;
}

export function isWaterReading(value: unknown): value is WaterReading {
  if (!value || typeof value !== 'object') return false;
  const row = value as WaterReading;
  return Number.isFinite(row.id) && Number.isFinite(row.water_level)
    && Number.isFinite(Date.parse(row.timestamp));
}

export function formatWater(value: number) {
  return Number.isFinite(value) ? value.toFixed(2) : '—';
}
