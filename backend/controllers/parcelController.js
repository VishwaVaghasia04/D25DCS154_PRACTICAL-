const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const Customer = require('../models/Customer');
const calculateCharge = require('../utils/calculateCharge');
const generateTrackingId = require('../utils/generateTrackingId');
const parcelEvents = require('../events/parcelEvents');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

async function findParcelByIdOrTracking(identifier) {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    return Parcel.findById(identifier);
  }
  return Parcel.findOne({ trackingId: identifier });
}

async function createParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!mongoose.Types.ObjectId.isValid(originHubId)) {
      return res.status(400).json({ message: 'Invalid origin hub identifier.' });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({ message: 'Origin hub not found.' });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        message: 'Selected origin hub is currently non-operational.'
      });
    }

    const numericWeight = Number(weightKg);
    const charge = calculateCharge(numericWeight, serviceType);

    let savedParcel = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const trackingId = generateTrackingId();
      try {
        savedParcel = await Parcel.create({
          trackingId,
          customerId: req.user.id,
          originHubId: hub._id,
          destinationCity: String(destinationCity).trim(),
          weightKg: numericWeight,
          serviceType,
          charge,
          status: 'booked'
        });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.trackingId && attempt < 4) {
          continue;
        }
        throw err;
      }
    }

    const customer = await Customer.findById(req.user.id).select('email').lean();

    // Emit asynchronously without awaiting notification completion
    parcelEvents.emit('parcel-booked', {
      trackingId: savedParcel.trackingId,
      destinationCity: savedParcel.destinationCity,
      customerEmail: customer?.email || ''
    });

    return res.status(201).json({
      message: 'Parcel booked successfully.',
      parcel: savedParcel
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .lean();

    return res.status(200).json({
      count: parcels.length,
      parcels
    });
  } catch (err) {
    return next(err);
  }
}

async function cancelParcel(req, res, next) {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        message: 'Forbidden. You can only cancel your own parcels.'
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        message: `Cannot cancel parcel with status '${parcel.status}'. Only booked parcels can be cancelled.`
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      message: 'Parcel cancelled successfully.',
      parcel
    });
  } catch (err) {
    return next(err);
  }
}

async function updateParcelStatus(req, res, next) {
  try {
    const { status } = req.body || {};

    if (!FLOW.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${FLOW.join(', ')}.`
      });
    }

    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    if (parcel.status === 'cancelled') {
      return res.status(400).json({
        message: 'Cancelled parcels cannot re-enter the delivery flow.'
      });
    }

    const currentIdx = FLOW.indexOf(parcel.status);
    const nextIdx = FLOW.indexOf(status);

    if (currentIdx === -1 || nextIdx !== currentIdx + 1) {
      const expected = FLOW[currentIdx + 1];
      return res.status(400).json({
        message: expected
          ? `Invalid transition from '${parcel.status}' to '${status}'. Next allowed status is '${expected}'.`
          : `Parcel is already in terminal status '${parcel.status}'.`
      });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({
      message: 'Parcel status updated successfully.',
      parcel
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  FLOW,
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};
