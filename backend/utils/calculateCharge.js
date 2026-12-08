/**
 * Calculate courier shipping charge in INR.
 * Formula: (50 + 20 * weightKg) * multiplier, rounded to nearest rupee.
 * Standard = 1, Express = 1.5.
 */
function calculateCharge(weightKg, serviceType) {
  const weight = Number(weightKg);
  if (!Number.isFinite(weight) || weight < 0.1 || weight > 30) {
    throw new Error('Weight must be a numeric value between 0.1 and 30 kg');
  }

  if (serviceType !== 'standard' && serviceType !== 'express') {
    throw new Error('Service type must be either standard or express');
  }

  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round((50 + 20 * weight) * multiplier);
}

module.exports = calculateCharge;
