const readline = require('readline');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');

dotenv.config();

function askQuestion(rl, query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function createAgent() {
  let name = process.env.AGENT_NAME;
  let email = process.env.AGENT_EMAIL;
  let password = process.env.AGENT_PASSWORD;
  const phone = process.env.AGENT_PHONE || '';
  const role = process.env.AGENT_ROLE === 'admin' ? 'admin' : 'agent';

  if (!name || !email || !password) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    try {
      if (!name) name = (await askQuestion(rl, 'Agent full name: ')).trim();
      if (!email) email = (await askQuestion(rl, 'Agent email: ')).trim().toLowerCase();
      if (!password) password = await askQuestion(rl, 'Agent password (min 6 chars): ');
    } finally {
      rl.close();
    }
  }

  if (!name || !email || !password || password.length < 6) {
    throw new Error('Valid name, email, and password (min 6 characters) are required.');
  }

  await connectDB();

  const existing = await Customer.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new Error(`Account with email ${email} already exists.`);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const agent = await Customer.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    phone,
    role
  });

  console.log(`Created ${agent.role} account: ${agent.email} (id=${agent._id})`);
}

if (require.main === module) {
  createAgent()
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Agent creation failed:', err.message);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    });
}

module.exports = createAgent;
