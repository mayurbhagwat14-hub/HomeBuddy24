const express = require('express');
const router = express.Router();
const {
  placeOrder,
  getMyOrders,
  getAdminOrders,
  updateOrderStatus,
  getPublicConfig,
  updateAdminConfig
} = require('../controllers/k2PureOrderController');
const { authenticate } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// Public config for slider banners & packs
router.get('/config', getPublicConfig);

// Logged-in user's K2 Pure orders
router.get('/my', authenticate, getMyOrders);

// Public / User order placement (attaches user if Authorization header is valid, otherwise guest)
router.post('/', async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return authenticate(req, res, (err) => {
      // Even if token is expired/invalid, allow placing order with provided phone & address
      if (err) req.user = null;
      next();
    });
  }
  next();
}, placeOrder);

// Admin routes
router.get('/admin', authenticate, isAdmin, getAdminOrders);
router.patch('/admin/:id/status', authenticate, isAdmin, updateOrderStatus);
router.put('/admin/config', authenticate, isAdmin, updateAdminConfig);

module.exports = router;
