const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  imageUrl: { type: String, required: true, trim: true },
  badge: { type: String, default: '100% Pure & Safe', trim: true },
  highlight: { type: String, default: 'Order K2 Pure Drinking Water — Doorstep Delivery', trim: true }
}, { _id: true });

const packSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  size: { type: String, default: '', trim: true },
  price: { type: Number, required: true, min: 0 },
  mrp: { type: Number, default: 0, min: 0 },
  tag: { type: String, default: 'Popular', trim: true },
  description: { type: String, default: '', trim: true },
  imageUrl: { type: String, default: '', trim: true },
  isActive: { type: Boolean, default: true }
}, { _id: true });

const k2PureConfigSchema = new mongoose.Schema({
  isVisible: { type: Boolean, default: true },
  sectionTitle: { type: String, default: 'K2 Pure Packaged Water', trim: true },
  sectionSubtitle: { type: String, default: "Nature's Purity • Tap banner to order", trim: true },
  banners: {
    type: [bannerSchema],
    default: [
      {
        imageUrl: '/k2-pure-banner.jpg',
        badge: '100% Pure & Safe',
        highlight: 'Order K2 Pure Drinking Water — Doorstep Delivery'
      }
    ]
  },
  packs: {
    type: [packSchema],
    default: [
      { name: 'K2 Pure 600ml (Box of 24)', price: 240, tag: 'Popular', isActive: true },
      { name: 'K2 Pure 1L (Box of 12)', price: 200, tag: 'Best Value', isActive: true },
      { name: 'K2 Pure 20L Water Jar', price: 60, tag: 'Home / Office', isActive: true },
      { name: 'Bulk / Event Order (Custom)', price: 0, tag: 'Custom Quote', isActive: true }
    ]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('K2PureConfig', k2PureConfigSchema);
