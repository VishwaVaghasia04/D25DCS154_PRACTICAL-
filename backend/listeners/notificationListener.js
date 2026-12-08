const parcelEvents = require('../events/parcelEvents');

let listenersRegistered = false;

function simulateSmsDelay(ms = 2000) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function registerNotificationListeners() {
  if (listenersRegistered) {
    return;
  }

  parcelEvents.on('parcel-booked', async (payload) => {
    try {
      const { trackingId, destinationCity, customerEmail } = payload || {};
      console.log(
        `[NOTIFY] start | ${new Date().toISOString()} | trackingId=${trackingId} | to=${customerEmail || 'unknown'} | destination=${destinationCity}`
      );

      await simulateSmsDelay(2000);

      console.log(
        `[NOTIFY] done | ${new Date().toISOString()} | trackingId=${trackingId} | SMS dispatched`
      );
    } catch (err) {
      console.error(`[NOTIFY] error | ${new Date().toISOString()} | ${err.message}`);
    }
  });

  listenersRegistered = true;
}

module.exports = registerNotificationListeners;
