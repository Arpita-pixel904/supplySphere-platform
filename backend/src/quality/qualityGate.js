const ALLOWED_DISPOSITIONS = ['ACCEPT', 'QUARANTINE', 'REJECT', 'REWORK'];

export function evaluateLotQuality({
  lotId,
  sku,
  sampleSize,
  defectsFound,
  maxDefectRatePct = 2.0
}) {
  const safeSample = Math.max(1, Number(sampleSize || 1));
  const safeDefects = Math.max(0, Number(defectsFound || 0));
  const defectRatePct = Math.round(((safeDefects / safeSample) * 100) * 100) / 100;
  const passed = defectRatePct <= Number(maxDefectRatePct);

  return {
    lotId,
    sku,
    sampleSize: safeSample,
    defectsFound: safeDefects,
    defectRatePct,
    maxDefectRatePct: Number(maxDefectRatePct),
    passed,
    suggestedDisposition: passed ? 'ACCEPT' : defectRatePct > 10 ? 'REJECT' : 'QUARANTINE'
  };
}

export function isValidDisposition(disposition) {
  return ALLOWED_DISPOSITIONS.includes(disposition);
}