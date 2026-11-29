import type { BigramLatencyStat, KeyLatencyStat, KeystrokeRecord } from "@typerun/contracts";

interface Accumulator {
  count: number;
  totalMs: number;
  maxMs: number;
}

function recordSample(map: Map<string, Accumulator>, label: string, deltaMs: number): void {
  const existing = map.get(label);
  if (existing) {
    existing.count += 1;
    existing.totalMs += deltaMs;
    if (deltaMs > existing.maxMs) {
      existing.maxMs = deltaMs;
    }
  } else {
    map.set(label, { count: 1, totalMs: deltaMs, maxMs: deltaMs });
  }
}

export function computeKeyLatencyStats(
  records: readonly KeystrokeRecord[],
  limit = 5
): readonly KeyLatencyStat[] {
  const map = new Map<string, Accumulator>();
  for (let i = 1; i < records.length; i += 1) {
    const rec = records[i];
    if (!rec || rec.deltaMs <= 0) continue;
    recordSample(map, rec.expected, rec.deltaMs);
  }

  return Array.from(map.entries())
    .map(([key, acc]) => ({
      key,
      count: acc.count,
      avgMs: Math.round(acc.totalMs / acc.count),
      maxMs: Math.round(acc.maxMs)
    }))
    .sort((a, b) => b.avgMs - a.avgMs || b.maxMs - a.maxMs)
    .slice(0, limit);
}

export function computeBigramLatencyStats(
  records: readonly KeystrokeRecord[],
  limit = 5
): readonly BigramLatencyStat[] {
  const map = new Map<string, Accumulator>();
  for (let i = 1; i < records.length; i += 1) {
    const prev = records[i - 1];
    const curr = records[i];
    if (!prev || !curr || curr.deltaMs <= 0) continue;
    recordSample(map, `${prev.expected}${curr.expected}`, curr.deltaMs);
  }

  return Array.from(map.entries())
    .map(([bigram, acc]) => ({
      bigram,
      count: acc.count,
      avgMs: Math.round(acc.totalMs / acc.count),
      maxMs: Math.round(acc.maxMs)
    }))
    .sort((a, b) => b.avgMs - a.avgMs || b.maxMs - a.maxMs)
    .slice(0, limit);
}
