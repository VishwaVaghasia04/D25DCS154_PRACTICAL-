const crypto = require('crypto');

/**
 * Generate a SwiftParcel tracking ID: SP + epoch ms + 6 random digits.
 */
function generateTrackingId() {
  const timestamp = Date.now();
  const randomDigits = crypto.randomInt(100000, 1000000);
  return `SP${timestamp}${randomDigits}`;
}

module.exports = generateTrackingId;
