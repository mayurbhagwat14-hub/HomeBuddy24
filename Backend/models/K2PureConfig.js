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
      { name: 'K2 Pure 200ml (Peti of 48 Bottles)', size: '48 Bottles / Peti', price: 115, mrp: 119, tag: 'Wholesale (1,000+ Peti)', isActive: true },
      { name: 'K2 Pure 500ml (Peti of 24 Bottles)', size: '24 Bottles / Peti', price: 90, mrp: 94, tag: 'Popular • 1,000+ Peti', isActive: true },
      { name: 'K2 Pure 1 Litre (Peti of 12 Bottles)', size: '12 Bottles / Peti', price: 70, mrp: 73, tag: 'Best Value • 1,000+ Peti', isActive: true },
      { name: '3,000 Peti Mix Packing (All Sizes)', size: '3,000 Peti (Mix)', price: 357000, mrp: 357000, tag: 'Mega Bulk Deal', isActive: true }
    ]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('K2PureConfig', k2PureConfigSchema);
