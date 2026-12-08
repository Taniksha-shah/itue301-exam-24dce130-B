// charge = 50 + 20 × weightKg; ×1.5 for express; rounded to the nearest rupee
// Example: 2 kg express = (50 + 40) × 1.5 = 135
module.exports = function calcCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return Math.round(serviceType === "express" ? base * 1.5 : base);
};
