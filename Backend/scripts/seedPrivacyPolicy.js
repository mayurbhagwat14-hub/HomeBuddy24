const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const PrivacyPolicy = require('../models/PrivacyPolicy');

const SEED_POLICIES = [
  {
    audience: 'all',
    title: 'HomeBuddy24 Privacy Policy',
    effectiveDate: 'December 2026',
    contactEmail: 'support@homebuddy24.in',
    intro:
      'HomeBuddy24 respects your privacy and is committed to protecting the personal information you share with us while using our website, mobile apps, and doorstep home services.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'We collect your name, mobile number, email address, delivery/service addresses, booking history, and device tokens (for push notifications) when you register or use our services.'
      },
      {
        heading: '2. Location & Notification Permissions',
        body: 'Location access is used to show available services, assign nearby professionals, and track doorstep arrivals. Notification permissions allow us to send booking updates, OTPs, and order alerts.'
      },
      {
        heading: '3. Payments & Security',
        body: 'Online payments are processed securely through PCI-DSS compliant payment gateways (such as Razorpay). We do not store your full card, CVV, or UPI PIN details on our servers.'
      },
      {
        heading: '4. Data Sharing & Retention',
        body: 'We only share necessary booking details (name, phone, address) with the assigned vendor or service professional to complete your order. You may request account or data deletion by contacting our support team.'
      },
      {
        heading: '5. Contact Us',
        body: 'For any privacy-related questions, data access requests, or complaints, please email us at support@homebuddy24.in.'
      }
    ]
  },
  {
    audience: 'user',
    title: 'Customer Privacy Policy',
    effectiveDate: 'December 2026',
    contactEmail: 'support@homebuddy24.in',
    intro:
      'This Privacy Policy explains how HomeBuddy24 collects, uses, and protects customer data when booking home services, ordering store products, or ordering K2 Pure drinking water.',
    sections: [
      {
        heading: '1. Customer Data We Collect',
        body: 'We collect your name, 10-digit phone number, saved addresses, booking/order details, wallet transactions, and FCM push notification tokens to keep you updated on your orders.'
      },
      {
        heading: '2. How We Use Your Information',
        body: 'Your information is used to verify OTP logins, match you with verified nearby professionals, deliver store/water orders, process refunds, and send real-time status notifications.'
      },
      {
        heading: '3. Location Data',
        body: 'We use your selected or GPS location solely to check service availability in your city and ensure accurate doorstep delivery.'
      },
      {
        heading: '4. Your Rights & Logout',
        body: 'You can update your profile anytime, disable push notifications from Settings, or log out securely to remove your device notification token.'
      }
    ]
  },
  {
    audience: 'vendor',
    title: 'Vendor Partner Privacy Policy',
    effectiveDate: 'December 2026',
    contactEmail: 'support@homebuddy24.in',
    intro:
      'This Privacy Policy governs how HomeBuddy24 collects and processes business, KYC, banking, and operational data for registered Vendor Partners.',
    sections: [
      {
        heading: '1. Business & KYC Information',
        body: 'We collect business name, owner contact details, Aadhaar/PAN verification documents, GST details (if applicable), and service catalog information to verify and onboard partners.'
      },
      {
        heading: '2. Bank & Payout Details',
        body: 'Bank account or UPI details provided by you are used strictly for processing settlements, wallet withdrawals, and tax/ledger records.'
      },
      {
        heading: '3. Order & Worker Management',
        body: 'Booking alerts, customer service addresses, and worker assignment logs are shared within your authorized vendor account to fulfill customer requests.'
      }
    ]
  },
  {
    audience: 'worker',
    title: 'Service Expert (Worker) Privacy Policy',
    effectiveDate: 'December 2026',
    contactEmail: 'support@homebuddy24.in',
    intro:
      'This Privacy Policy explains how HomeBuddy24 handles profile, identity, location, and job-related information for registered Service Experts (Workers).',
    sections: [
      {
        heading: '1. Profile & Identity Verification',
        body: 'We collect your name, phone number, photo, skill category, and KYC documents to verify your identity and maintain customer trust.'
      },
      {
        heading: '2. Live Location & Job Tracking',
        body: 'During active jobs, location updates may be used to help customers track your arrival and verify doorstep service completion.'
      },
      {
        heading: '3. Earnings & Notifications',
        body: 'Job payout records, wallet history, and push notification tokens are used to alert you about assigned jobs and payout updates.'
      }
    ]
  }
];

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  for (const item of SEED_POLICIES) {
    await PrivacyPolicy.findOneAndUpdate(
      { audience: item.audience },
      { $set: item },
      { upsert: true, new: true }
    );
  }

  console.log('Seeded Privacy Policies:', await PrivacyPolicy.countDocuments());
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
