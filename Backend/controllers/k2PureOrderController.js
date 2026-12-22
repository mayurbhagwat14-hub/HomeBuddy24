const K2PureOrder = require('../models/K2PureOrder');
const K2PureConfig = require('../models/K2PureConfig');

const generateOrderNumber = () => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `K2P-${Date.now().toString().slice(-6)}-${rand}`;
};

/**
 * Place a new K2 Pure water order (User / Guest)
 * @route POST /api/k2-pure-orders
 */
const placeOrder = async (req, res) => {
  try {
    const {
      customerName,
      customerPhone,
      deliveryAddress,
      city = '',
      pincode = '',
      packName,
      unitPrice = 0,
      quantity = 1,
      paymentMethod = 'cod',
      notes = ''
    } = req.body;

    if (!customerName?.trim() || !customerPhone?.trim() || !deliveryAddress?.trim() || !packName?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone number, delivery address, and pack selection are required'
      });
    }

    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const price = Math.max(0, Number(unitPrice) || 0);
    const totalAmount = price * qty;

    const order = await K2PureOrder.create({
      orderNumber: generateOrderNumber(),
      userId: req.user?._id || null,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      packName: packName.trim(),
      unitPrice: price,
      quantity: qty,
      totalAmount,
      paymentMethod: paymentMethod === 'online' ? 'online' : 'cod',
      notes: notes.trim(),
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'K2 Pure order placed successfully!',
      data: order
    });
  } catch (error) {
    console.error('Error placing K2 Pure order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to place order. Please try again.'
    });
  }
};

/**
 * Get all K2 Pure orders for Admin
 * @route GET /api/k2-pure-orders/admin
 */
const getAdminOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { status } : {};

    const [orders, counts] = await Promise.all([
      K2PureOrder.find(filter).sort({ createdAt: -1 }).lean(),
      K2PureOrder.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ]);

    const stats = {
      all: 0,
      pending: 0,
      confirmed: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0
    };
    counts.forEach((c) => {
      stats[c._id] = c.count;
      stats.all += c.count;
    });

    res.status(200).json({
      success: true,
      data: orders,
      stats
    });
  } catch (error) {
    console.error('Error fetching K2 Pure admin orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch K2 Pure orders'
    });
  }
};

/**
 * Update K2 Pure order status (Admin)
 * @route PATCH /api/k2-pure-orders/admin/:id/status
 */
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body;
    const allowed = ['pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled'];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status'
      });
    }

    const update = { status };
    if (adminNote !== undefined) update.adminNote = String(adminNote).trim();
    if (status === 'confirmed') update.confirmedAt = new Date();
    if (status === 'out_for_delivery') update.dispatchedAt = new Date();
    if (status === 'delivered') update.deliveredAt = new Date();
    if (status === 'cancelled') update.cancelledAt = new Date();

    const order = await K2PureOrder.findByIdAndUpdate(id, update, { new: true });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      message: `Order marked as ${status.replace(/_/g, ' ')}`,
      data: order
    });
  } catch (error) {
    console.error('Error updating K2 Pure order status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update order status'
    });
  }
};

/**
 * Get public K2 Pure slider & packs config
 * @route GET /api/k2-pure-orders/config
 */
const getPublicConfig = async (req, res) => {
  try {
    let config = await K2PureConfig.findOne();
    if (!config) {
      config = await K2PureConfig.create({});
    }
    res.status(200).json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error fetching K2 Pure config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch K2 Pure configuration'
    });
  }
};

/**
 * Update K2 Pure slider & packs config (Admin)
 * @route PUT /api/k2-pure-orders/admin/config
 */
const updateAdminConfig = async (req, res) => {
  try {
    const { isVisible, sectionTitle, sectionSubtitle, banners, packs } = req.body;
    let config = await K2PureConfig.findOne();
    if (!config) {
      config = new K2PureConfig({});
    }

    if (typeof isVisible === 'boolean') config.isVisible = isVisible;
    if (typeof sectionTitle === 'string' && sectionTitle.trim()) config.sectionTitle = sectionTitle.trim();
    if (typeof sectionSubtitle === 'string') config.sectionSubtitle = sectionSubtitle.trim();
    if (Array.isArray(banners)) {
      config.banners = banners
        .filter((b) => b && b.imageUrl && String(b.imageUrl).trim())
        .map((b) => ({
          imageUrl: String(b.imageUrl).trim(),
          badge: String(b.badge || '100% Pure & Safe').trim(),
          highlight: String(b.highlight || 'Order K2 Pure Drinking Water — Doorstep Delivery').trim()
        }));
    }
    if (Array.isArray(packs)) {
      config.packs = packs
        .filter((p) => p && p.name && String(p.name).trim())
        .map((p) => ({
          name: String(p.name).trim(),
          size: String(p.size || '').trim(),
          price: Math.max(0, Number(p.price) || 0),
          mrp: Math.max(0, Number(p.mrp) || 0),
          tag: String(p.tag || 'Pack').trim(),
          description: String(p.description || '').trim(),
          imageUrl: String(p.imageUrl || '').trim(),
          isActive: p.isActive !== false
        }));
    }

    await config.save();
    res.status(200).json({
      success: true,
      message: 'K2 Pure slider & packs updated successfully',
      data: config
    });
  } catch (error) {
    console.error('Error updating K2 Pure config:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update K2 Pure configuration'
    });
  }
};

/**
 * Get logged-in user's K2 Pure orders
 * @route GET /api/k2-pure-orders/my
 */
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user?._id;
    const phone = req.user?.phone;
    const query = [];
    if (userId) query.push({ userId });
    if (phone) query.push({ customerPhone: String(phone).replace(/\D/g, '').slice(-10) });

    if (query.length === 0) {
      return res.status(200).json({ success: true, data: [] });
    }

    const orders = await K2PureOrder.find({ $or: query }).sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    console.error('Error fetching user K2 Pure orders:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch your orders' });
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getAdminOrders,
  updateOrderStatus,
  getPublicConfig,
  updateAdminConfig
};
