// Charge rule: ₹50 + ₹20 × weightKg, ×1.5 for express, rounded to nearest rupee.
// Example: 2 kg express = (50 + 40) × 1.5 = ₹135
export function calcCharge(weightKg, serviceType) {
  const w = Number(weightKg);
  if (!Number.isFinite(w) || w <= 0) return 0;
  const base = 50 + 20 * w;
  const total = serviceType === "express" ? base * 1.5 : base;
  return Math.round(total);
}
