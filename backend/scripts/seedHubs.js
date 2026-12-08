const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

dotenv.config();

const INITIAL_HUBS = [
  {
    name: 'Ahmedabad Central',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true
  },
  {
    name: 'Surat Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true
  },
  {
    name: 'Vadodara Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false
  }
];

async function seedHubs() {
  await connectDB();

  for (const hub of INITIAL_HUBS) {
    const existing = await Hub.findOne({ name: hub.name });
    if (existing) {
      console.log(`Skipped existing hub: ${hub.name} (${hub.pincode})`);
      continue;
    }

    await Hub.create(hub);
    console.log(`Seeded hub: ${hub.name} (${hub.pincode}) | operational=${hub.isOperational}`);
  }
}

if (require.main === module) {
  seedHubs()
    .then(async () => {
      await mongoose.disconnect();
      console.log('Hub seeding finished.');
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Hub seeding failed:', err.message);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    });
}

module.exports = { seedHubs, INITIAL_HUBS };
