const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { authenticate } = require('../../middleware/authMiddleware');
const { isUser } = require('../../middleware/roleMiddleware');
const {
  createPaymentOrder,
  verifyPaymentWebhook,
  processWalletPayment,
  processRefund,
  getPaymentHistory,
  confirmPayAtHome,
  confirmStorePayOnDelivery,
  createPlanOrder,
  verifyPlanPayment,
  getUpgradeDetails
} = require('../../controllers/paymentControllers/paymentController');

// Validation rules
const createOrderValidation = [
  body('bookingId').optional().isMongoId().withMessage('Valid booking ID is required'),
  body('storeOrderId').optional().isMongoId().withMessage('Valid store order ID is required'),
  body().custom((value, { req }) => {
    if (!req.body.bookingId && !req.body.storeOrderId) {
      throw new Error('Valid booking ID or store order ID is required');
    }
    return true;
  })
];

const verifyPaymentValidation = [
  body('razorpay_order_id').trim().notEmpty().withMessage('Order ID is required'),
  body('razorpay_payment_id').trim().notEmpty().withMessage('Payment ID is required'),
  body('razorpay_signature').trim().notEmpty().withMessage('Signature is required')
];

const walletPaymentValidation = [
  body('bookingId').isMongoId().withMessage('Valid booking ID is required')
];

const refundValidation = [
  body('bookingId').isMongoId().withMessage('Valid booking ID is required'),
  body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be a positive number')
];

// Routes
router.post('/create-order', authenticate, isUser, createOrderValidation, createPaymentOrder);
router.post('/verify', authenticate, isUser, verifyPaymentValidation, verifyPaymentWebhook);
router.post('/wallet', authenticate, isUser, walletPaymentValidation, processWalletPayment);
// SECURITY: '/refund' was exposed to users with no ownership/status check — any user could
// refund any paid booking (even completed ones) to their wallet. Refunds for users are issued
// by the cancel-booking flow (POST /api/users/bookings/:id/cancel), which applies the
// cancellation-fee policy. Mount processRefund only behind an admin route if needed.
// router.post('/refund', authenticate, isUser, refundValidation, processRefund);
router.post('/pay-at-home', authenticate, isUser, walletPaymentValidation, confirmPayAtHome);
router.post('/store-pay-on-delivery', authenticate, isUser, confirmStorePayOnDelivery);
router.get('/history', authenticate, isUser, getPaymentHistory);
router.post('/plan/create-order', authenticate, isUser, createPlanOrder);
router.post('/plan/verify', authenticate, isUser, verifyPlanPayment);
router.get('/plan/upgrade-details', authenticate, isUser, getUpgradeDetails);

module.exports = router;

