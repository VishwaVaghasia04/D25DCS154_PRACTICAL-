function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string' || !originHubId.trim()) {
    errors.push('Origin hub is required.');
  }

  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    errors.push('Destination city is required.');
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    !Number.isFinite(parsedWeight) ||
    parsedWeight < 0.1 ||
    parsedWeight > 30
  ) {
    errors.push('Weight must be a numeric value between 0.1 and 30 kg.');
  }

  if (serviceType !== 'standard' && serviceType !== 'express') {
    errors.push('Service type must be either standard or express.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: errors[0],
      errors
    });
  }

  return next();
}

module.exports = validateParcel;
