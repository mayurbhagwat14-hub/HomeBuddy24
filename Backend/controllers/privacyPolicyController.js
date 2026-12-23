const PrivacyPolicy = require('../models/PrivacyPolicy');

/**
 * Get public Privacy Policy by audience (all | user | vendor | worker)
 * Falls back to 'all' if audience-specific doc doesn't exist.
 * @route GET /api/privacy-policy?audience=user
 */
const getPublicPrivacyPolicy = async (req, res) => {
  try {
    const requested = String(req.query.audience || 'all').toLowerCase();
    const audience = ['all', 'user', 'vendor', 'worker'].includes(requested) ? requested : 'all';

    let policy = await PrivacyPolicy.findOne({ audience }).lean();
    if (!policy && audience !== 'all') {
      policy = await PrivacyPolicy.findOne({ audience: 'all' }).lean();
    }

    if (!policy) {
      return res.status(404).json({
        success: false,
        message: 'Privacy policy not configured yet'
      });
    }

    res.status(200).json({
      success: true,
      data: policy
    });
  } catch (error) {
    console.error('Error fetching privacy policy:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch privacy policy'
    });
  }
};

/**
 * Get all Privacy Policy documents for Admin
 * @route GET /api/privacy-policy/admin
 */
const getAdminPrivacyPolicies = async (req, res) => {
  try {
    const policies = await PrivacyPolicy.find({}).sort({ audience: 1 }).lean();
    res.status(200).json({
      success: true,
      data: policies
    });
  } catch (error) {
    console.error('Error fetching admin privacy policies:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch privacy policies'
    });
  }
};

/**
 * Create or update Privacy Policy for an audience (Admin)
 * @route PUT /api/privacy-policy/admin/:audience
 */
const upsertAdminPrivacyPolicy = async (req, res) => {
  try {
    const requested = String(req.params.audience || 'all').toLowerCase();
    if (!['all', 'user', 'vendor', 'worker'].includes(requested)) {
      return res.status(400).json({
        success: false,
        message: 'Audience must be one of: all, user, vendor, worker'
      });
    }

    const { title, effectiveDate, contactEmail, intro, sections } = req.body;

    const cleanSections = Array.isArray(sections)
      ? sections
          .filter((s) => s && (s.heading || s.body))
          .map((s) => ({
            heading: String(s.heading || '').trim() || 'Section',
            body: String(s.body || '').trim()
          }))
      : [];

    const policy = await PrivacyPolicy.findOneAndUpdate(
      { audience: requested },
      {
        $set: {
          audience: requested,
          title: String(title || 'Privacy Policy').trim(),
          effectiveDate: String(effectiveDate || '').trim(),
          contactEmail: String(contactEmail || '').trim(),
          intro: String(intro || '').trim(),
          sections: cleanSections,
          updatedBy: req.user?._id || null
        }
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: `Privacy policy (${requested}) saved successfully`,
      data: policy
    });
  } catch (error) {
    console.error('Error saving privacy policy:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save privacy policy'
    });
  }
};

module.exports = {
  getPublicPrivacyPolicy,
  getAdminPrivacyPolicies,
  upsertAdminPrivacyPolicy
};
