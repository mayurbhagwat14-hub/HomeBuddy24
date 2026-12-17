/**
 * One-time rebrand: set app name to "K2 Pure" and clear the old HomeBuddy logos
 * so every app falls back to the bundled /k2pure-logo.png.
 *
 * Run on the server:  node scripts/setK2PureBranding.js
 * (Same result as Admin -> Settings -> Branding: name "K2 Pure" and remove the logos.)
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const BrandingSetting = require('../models/BrandingSetting');

(async () => {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set in Backend/.env');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);

  const before = await BrandingSetting.findOne().lean();
  console.log('Before:', before ? { appName: before.appName, appLogo: before.appLogo } : 'no branding document');

  const after = await BrandingSetting.findOneAndUpdate(
    {},
    { $set: { appName: 'K2 Pure', appLogo: '', favicon: '', loginLogo: '', splashLogo: '' } },
    { new: true, upsert: true }
  ).lean();
  console.log('After: ', { appName: after.appName, appLogo: after.appLogo || '(bundled /k2pure-logo.png)' });

  await mongoose.disconnect();
  process.exit(0);
})().catch((err) => {
  console.error('Failed:', err.message);
  process.exit(1);
});
