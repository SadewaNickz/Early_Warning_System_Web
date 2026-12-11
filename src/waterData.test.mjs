import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatWater, isWaterReading } from './waterData.ts';

const now = Date.parse('2026-12-11T10:00:00+07:00');
const reading = (id, hoursAgo, water_level) => ({
  id, timestamp: new Date(now - hoursAgo * 3600000).toISOString(), water_level,
});

test('invalid API readings and missing water levels are not displayed as real measurements', () => {
  assert.equal(isWaterReading(reading(1, 0, 0)), true);
  assert.equal(isWaterReading({ ...reading(1, 0, 2), timestamp: 'invalid' }), false);
  assert.equal(isWaterReading({ ...reading(1, 0, 2), water_level: null }), false);
  assert.equal(formatWater(Number.NaN), '—');
  assert.equal(formatWater(0), '0.00');
});
