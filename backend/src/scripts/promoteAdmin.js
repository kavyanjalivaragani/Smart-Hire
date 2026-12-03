require('dotenv').config();
const readline = require('readline');
const connectDB = require('../config/db');
const User = require('../models/User');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter your existing SmartHire account email: ', async (email) => {
  try {
    await connectDB();

    const user = await User.findOneAndUpdate(
      { email: email.trim().toLowerCase() },
      { $set: { role: 'admin' } },
      { new: true, runValidators: true }
    );

    if (!user) {
      console.log('No account found with that email.');
    } else {
      console.log(`Admin access enabled for ${user.name}.`);
    }
  } catch (error) {
    console.error('Admin setup failed:', error.message);
  } finally {
    rl.close();
    process.exit();
  }
});
