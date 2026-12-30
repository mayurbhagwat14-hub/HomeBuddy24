const axios = require('axios');

const SMS_FAILED_MESSAGE = 'We could not send the OTP. Please try again.';

/**
 * Send SMS via SMS India Hub
 * @param {string} phone - Phone number
 * @param {string} message - Message content
 * @returns {Promise<Object>} - Response data
 */
const sendSMS = async (phone, message) => {
  const last10 = String(phone || '').replace(/\D/g, '').slice(-10);
  const maskedPhone = `******${last10.slice(-4)}`;
  try {
    // Check for Test Mode
    // Test / store-review numbers never get a real SMS (their OTP is always 123456)
    const { isTestPhone } = require('../utils/redisOtp.util');
    if (process.env.USE_DEFAULT_OTP === 'true' || isTestPhone(phone)) {
      console.log(`[SMS MOCK] Default OTP in use for ${maskedPhone}, SMS not sent`);
      return { success: true, data: 'Mock Success' };
    }

    // Check if SMS credentials are configured
    if (!process.env.SMS_INDIA_HUB_API_KEY || !process.env.SMS_INDIA_HUB_SENDER_ID) {
      console.warn('[SMS] SMS credentials missing in .env. SMS not sent.');
      return { success: false, message: SMS_FAILED_MESSAGE };
    }

    // Build parameters with multiple possible auth field names
    const params = {
      // Primary fields (as per docs)
      user: process.env.SMS_INDIA_HUB_USERNAME,
      password: process.env.SMS_INDIA_HUB_API_KEY,
      // Fallback fields for compatibility
      username: process.env.SMS_INDIA_HUB_USERNAME,
      apikey: process.env.SMS_INDIA_HUB_API_KEY,
      // Always 91 + last 10 digits (10-digit numbers can themselves start with 91)
      msisdn: `91${last10}`,
      sid: process.env.SMS_INDIA_HUB_SENDER_ID,
      msg: message,
      fl: 0,
      gwid: 2,
    };
    // Add DLT Template ID if available
    if (process.env.SMS_INDIA_HUB_DLT_TEMPLATE_ID) {
      params.TemplateId = process.env.SMS_INDIA_HUB_DLT_TEMPLATE_ID;
    }

    // SMS_INDIA_HUB_URL can point to a Cloudflare Worker relay when the server is blocked
    const baseUrl = String(process.env.SMS_INDIA_HUB_URL || '').trim() || 'https://cloud.smsindiahub.in';
    const url = new URL('/vendorsms/pushsms.aspx', baseUrl);

    const response = await axios.get(url.toString(), { params, timeout: 20000 });

    // SMS India Hub can return HTTP 200 for refusals; only ErrorCode 000 means accepted
    let result = response.data;
    if (typeof result === 'string') {
      try { result = JSON.parse(result); } catch (_) { result = null; /* plain text means an error */ }
    }

    if (result?.ErrorCode !== '000') {
      console.error(`[SMS] Not accepted for ${maskedPhone}: HTTP ${response.status}, code ${result?.ErrorCode || 'none'}`);
      return { success: false, message: SMS_FAILED_MESSAGE };
    }

    console.log(`[SMS] Accepted for ${maskedPhone}`);
    return { success: true };
  } catch (error) {
    // Log only the status/code: the request URL contains the API key and OTP
    console.error(`[SMS] Request failed for ${maskedPhone}: ${error.response?.status || error.code || error.name}`);
    return { success: false, message: SMS_FAILED_MESSAGE };
  }
};

/**
 * Send OTP specific SMS
 * @param {string} phone - Phone number
 * @param {string} otp - OTP code
 */
const sendOTP = async (phone, otp) => {
  // DLT-compliant message format (must match registered template)
  // Template: "Welcome to the ##var## powered by SMSINDIAHUB. Your OTP for registration is ##var##"
  const appName = 'HOMECARE';
  const message = `Welcome to the ${appName} powered by SMSINDIAHUB. Your OTP for registration is ${otp}`;

  return sendSMS(phone, message);
};

module.exports = {
  sendSMS,
  sendOTP
};
