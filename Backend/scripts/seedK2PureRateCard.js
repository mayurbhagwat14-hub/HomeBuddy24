require('dotenv').config();
const mongoose = require('mongoose');
const K2PureConfig = require('../models/K2PureConfig');

const K2_PURE_RATE_CARD_PACKS = [
  {
    name: 'K2 Pure 200ml (Peti of 48 Bottles)',
    size: '48 Bottles / Peti',
    price: 115,
    mrp: 119,
    tag: 'Wholesale (1,000+ Peti)',
    description: 'Wholesale rate ₹115/Peti • Min order 1,000 peti (combined) • 100% advance • GST extra',
    isActive: true
  },
  {
    name: 'K2 Pure 500ml (Peti of 24 Bottles)',
    size: '24 Bottles / Peti',
    price: 90,
    mrp: 94,
    tag: 'Popular • 1,000+ Peti',
    description: 'Wholesale rate ₹90/Peti • Min order 1,000 peti (combined) • 100% advance • GST extra',
    isActive: true
  },
  {
    name: 'K2 Pure 1 Litre (Peti of 12 Bottles)',
    size: '12 Bottles / Peti',
    price: 70,
    mrp: 73,
    tag: 'Best Value • 1,000+ Peti',
    description: 'Wholesale rate ₹70/Peti • Min order 1,000 peti (combined) • 100% advance • GST extra',
    isActive: true
  },
  {
    name: 'K2 Pure 200ml Bulk Rate (48 Bottles)',
    size: '48 Bottles / Peti',
    price: 119,
    mrp: 130,
    tag: 'Bulk Rate Card',
    description: 'Final Rate ₹119/Peti • Clean, Safe & Refreshing Mineral Water • GST 18% extra',
    isActive: true
  },
  {
    name: 'K2 Pure 500ml Bulk Rate (24 Bottles)',
    size: '24 Bottles / Peti',
    price: 94,
    mrp: 110,
    tag: 'Bulk Rate Card',
    description: 'Final Rate ₹94/Peti • Clean, Safe & Refreshing Mineral Water • GST 18% extra',
    isActive: true
  },
  {
    name: 'K2 Pure 1 Ltr Bulk Rate (12 Bottles)',
    size: '12 Bottles / Peti',
    price: 73,
    mrp: 90,
    tag: 'Bulk Rate Card',
    description: 'Final Rate ₹73/Peti • Clean, Safe & Refreshing Mineral Water • GST 18% extra',
    isActive: true
  },
  {
    name: '3,000 Peti Mix Packing (All Sizes)',
    size: '3,000 Peti (Mix)',
    price: 357000,
    mrp: 357000,
    tag: 'Mega Bulk Deal',
    description: 'Mix packing all sizes (200ml, 500ml, 1 Ltr) • GST 18% extra • Contact +91 7014641102',
    isActive: true
  }
];

async function seedK2PureRateCard() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI / MONGODB_URI not found in .env');
  }

  await mongoose.connect(mongoUri);
  let config = await K2PureConfig.findOne();
  if (!config) {
    config = await K2PureConfig.create({
      isVisible: true,
      sectionTitle: 'K2 Pure Packaged Water',
      sectionSubtitle: "Nature's Purity • Wholesale & Bulk Orders (+91 7014641102)",
      packs: K2_PURE_RATE_CARD_PACKS
    });
    console.log('Created new K2PureConfig with', config.packs.length, 'packs');
  } else {
    config.isVisible = true;
    config.sectionTitle = 'K2 Pure Packaged Water';
    config.sectionSubtitle = "Nature's Purity • Wholesale & Bulk Orders (+91 7014641102)";
    config.packs = K2_PURE_RATE_CARD_PACKS;
    await config.save();
    console.log('Updated existing K2PureConfig with', config.packs.length, 'packs (banners preserved:', config.banners?.length || 0, ')');
  }

  await mongoose.disconnect();
}

seedK2PureRateCard()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
