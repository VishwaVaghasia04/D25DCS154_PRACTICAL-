const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const HUBS_CACHE_KEY = 'hubs:all';
const hubCache = new NodeCache({ stdTTL: 60 });

async function getHubs(req, res, next) {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs !== undefined) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json(cachedHubs);
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs, 60);
    res.set('X-Cache', 'MISS');
    return res.status(200).json(hubs);
  } catch (err) {
    return next(err);
  }
}

async function updateHub(req, res, next) {
  try {
    const { id } = req.params;
    const { isOperational, name, city, pincode } = req.body || {};

    const updates = {};
    if (typeof isOperational === 'boolean') updates.isOperational = isOperational;
    if (typeof name === 'string' && name.trim()) updates.name = name.trim();
    if (typeof city === 'string' && city.trim()) updates.city = city.trim();
    if (typeof pincode === 'string' && pincode.trim()) updates.pincode = pincode.trim();

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'Provide at least one valid hub field to update (e.g., isOperational).'
      });
    }

    const hub = await Hub.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!hub) {
      return res.status(404).json({
        message: 'Hub not found.'
      });
    }

    hubCache.del(HUBS_CACHE_KEY);
    return res.status(200).json({
      message: 'Hub updated successfully.',
      hub
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHubs,
  updateHub,
  hubCache,
  HUBS_CACHE_KEY
};
