const express = require('express');
const router = express.Router();
const {
  getPublicPrivacyPolicy,
  getAdminPrivacyPolicies,
  upsertAdminPrivacyPolicy
} = require('../controllers/privacyPolicyController');
const { authenticate } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

// Public endpoint used by User, Vendor, Worker, and Public pages
router.get('/', getPublicPrivacyPolicy);

// Admin management endpoints
router.get('/admin', authenticate, isAdmin, getAdminPrivacyPolicies);
router.put('/admin/:audience', authenticate, isAdmin, upsertAdminPrivacyPolicy);

module.exports = router;
