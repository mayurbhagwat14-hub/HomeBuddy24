const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const PrivacyPolicy = require('../models/PrivacyPolicy');

const SEED_POLICIES = [
  {
    audience: 'all',
    title: 'HomeBuddy24 (K2 Pure) Privacy Policy',
    effectiveDate: 'December 23, 2026',
    contactEmail: 'support@homebuddy24.in',
    intro:
      'Welcome to HomeBuddy24 (operating K2 Pure & HomeBuddy24 Services). We respect your privacy and are committed to safeguarding your personal, business, and financial information. This Privacy Policy explains how we collect, use, store, share, and protect your information when you access our website, mobile web-app, or Android/iOS applications, in compliance with the Information Technology Act, 2000, the SPDI Rules, and the Digital Personal Data Protection (DPDP) Act, 2023.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'We collect information you provide directly to us, including your full name, 10-digit mobile number, email address, residential or commercial service addresses, city/pincode, profile photo, booking/order history, and support communications. When you register as a Vendor or Service Expert (Worker), we also collect business details, KYC documents (Aadhaar/PAN), and bank/UPI payout information.'
      },
      {
        heading: '2. Device Permissions & Technical Data',
        body: 'With your explicit consent, our app may request access to:\n• Location (GPS / Approximate): To detect your serviceable city, show nearby professionals, and enable live arrival tracking.\n• Camera & Storage/Photos: To upload profile photos, service site images, KYC documents, or scrap/product photos.\n• Push Notifications (FCM): To deliver real-time OTPs, booking confirmations, job alerts, and order status updates.\n• Device & Log Data: Browser type, OS version, IP address, and crash diagnostics to keep the platform secure and fast.'
      },
      {
        heading: '3. How We Use Your Information',
        body: 'We use your data strictly to:\n• Authenticate your account via OTP and prevent unauthorized access.\n• Match service bookings with verified Vendors and Workers in your area.\n• Process and deliver Store and K2 Pure packaged water orders.\n• Facilitate secure payments, wallet credits, refunds, and settlements.\n• Send transactional notifications, invoices, and customer support responses.\n• Improve app performance, prevent fraud, and comply with legal obligations.'
      },
      {
        heading: '4. Payments & Financial Security',
        body: 'All online payments (UPI, Cards, NetBanking, Wallets) are processed through PCI-DSS compliant third-party payment gateways such as Razorpay. HomeBuddy24 never stores your complete debit/credit card numbers, CVV, or UPI PIN on its servers.'
      },
      {
        heading: '5. Information Sharing & Disclosure',
        body: 'We do not sell or rent your personal data to third-party marketers. We share only the minimum required information with:\n• Assigned Vendors / Service Experts: Name, phone number, and service address to complete your booking.\n• Delivery & Logistics Partners: Address and contact number for product or K2 Pure water delivery.\n• Infrastructure Providers: Cloud hosting, SMS/OTP gateways, Cloudinary media storage, and Firebase Cloud Messaging solely for operating platform features.\n• Legal Authorities: When required by applicable law, court order, or government regulation.'
      },
      {
        heading: '6. Cookies & Local Storage',
        body: 'We use browser localStorage, sessionStorage, and secure cookies to keep you signed in, remember your selected city/address, preserve your cart items, and manage notification tokens. Disabling storage may affect core app functionality.'
      },
      {
        heading: '7. Data Retention & Account Deletion',
        body: 'We retain your personal data only as long as your account is active or as required for tax, accounting, and dispute resolution. When you log out, your active FCM push notification token is removed from our database. You may request permanent deletion of your account and personal data at any time by contacting support@homebuddy24.in.'
      },
      {
        heading: '8. Children’s Privacy',
        body: 'Our services are intended for individuals aged 18 years and older. We do not knowingly collect personal information from minors.'
      },
      {
        heading: '9. Changes to This Privacy Policy',
        body: 'We may update this Privacy Policy periodically to reflect new features or legal requirements. Updates will be published directly on this page with a revised Effective Date.'
      },
      {
        heading: '10. Grievance Officer & Contact Us',
        body: 'If you have questions, concerns, or requests regarding your privacy or personal data, please contact our Grievance & Support Team at support@homebuddy24.in.'
      }
    ]
  },
  {
    audience: 'user',
    title: 'Customer Privacy Policy',
    effectiveDate: 'December 23, 2026',
    contactEmail: 'support@homebuddy24.in',
    intro:
      'This Customer Privacy Policy explains how HomeBuddy24 collects, uses, and protects your personal data when you book doorstep home services, purchase store items, sell scrap, or order K2 Pure packaged drinking water.',
    sections: [
      {
        heading: '1. Personal Information We Collect',
        body: 'When you create an account or place an order, we collect your name, 10-digit mobile number, optional email address, saved delivery/service addresses, city/pincode, and order/booking history.'
      },
      {
        heading: '2. Location, Camera & Notification Permissions',
        body: '• Location: Used to auto-detect your city, validate service availability, and help professionals reach your doorstep accurately.\n• Camera / Gallery: Used only when you choose to upload a profile picture or scrap/service issue photos.\n• Push Notifications (FCM): Used to send instant alerts for booking confirmation, technician assignment, arrival tracking, and K2 Pure water order updates.'
      },
      {
        heading: '3. How Your Data Is Used',
        body: 'Your details are used to verify OTP login, assign nearby verified professionals, process wallet & Razorpay payments, generate invoices, handle cancellations/refunds, and provide customer support.'
      },
      {
        heading: '4. Sharing with Service Professionals',
        body: 'Once a booking is confirmed, your name, phone number, and service address are shared only with the assigned Vendor and Service Expert so they can contact you and complete the job.'
      },
      {
        heading: '5. Payment & Wallet Security',
        body: 'Online transactions are encrypted and handled by Razorpay. Wallet balances, referral rewards, and cashback credits are recorded securely against your user account.'
      },
      {
        heading: '6. Managing Your Privacy & Logout',
        body: 'You can edit your profile, manage saved addresses, or toggle push notifications anytime from Account → Settings. Logging out securely removes your device FCM token from our servers so you stop receiving push alerts on that device.'
      },
      {
        heading: '7. Data Deletion & Support',
        body: 'To request account deletion or a copy of your data, email support@homebuddy24.in from your registered email or reach out via Account → Help & Support.'
      }
    ]
  },
  {
    audience: 'vendor',
    title: 'Vendor Partner Privacy Policy',
    effectiveDate: 'December 23, 2026',
    contactEmail: 'support@homebuddy24.in',
    intro:
      'This Privacy Policy governs how HomeBuddy24 collects, verifies, stores, and protects business, KYC, banking, and operational data for registered Vendor Partners.',
    sections: [
      {
        heading: '1. Business & KYC Data Collected',
        body: 'During onboarding and profile updates, we collect your full name, business/shop name, mobile number, email, business address, service categories, and KYC verification documents (such as Aadhaar, PAN, and shop registration).'
      },
      {
        heading: '2. Bank Account & Settlement Information',
        body: 'We collect your bank account number, IFSC code, account holder name, or UPI ID solely to process booking payouts, wallet withdrawals, and tax/GST settlement records.'
      },
      {
        heading: '3. Booking Alerts & Worker Management',
        body: 'Your business availability, service areas, and worker assignments are used to route nearby customer bookings to your dashboard and notify you via real-time push alerts and Socket updates.'
      },
      {
        heading: '4. Customer Data Confidentiality',
        body: 'Customer phone numbers, addresses, and booking details shared with you must be used strictly to fulfill the assigned HomeBuddy24 booking. Misuse, unauthorized solicitation, or sharing customer data with third parties is strictly prohibited.'
      },
      {
        heading: '5. Security, Retention & Account Closure',
        body: 'KYC documents and payout ledgers are stored securely and retained as required by Indian financial and tax regulations. Logging out clears your active FCM device token. For account closure or data queries, contact support@homebuddy24.in.'
      }
    ]
  },
  {
    audience: 'worker',
    title: 'Service Expert (Worker) Privacy Policy',
    effectiveDate: 'December 23, 2026',
    contactEmail: 'support@homebuddy24.in',
    intro:
      'This Privacy Policy explains how HomeBuddy24 handles personal, verification, location, and job performance information for registered Service Experts (Workers).',
    sections: [
      {
        heading: '1. Identity & Profile Information',
        body: 'We collect your name, mobile number, profile photograph, skill categories, assigned vendor details, and identity documents (Aadhaar/PAN) to verify your profile and ensure customer safety.'
      },
      {
        heading: '2. Live Location & Job Tracking',
        body: 'When you start a job journey or have an active assignment, your location updates may be used to calculate arrival distance and display live tracking to the customer and vendor until the job is completed.'
      },
      {
        heading: '3. Job Notifications & Earnings',
        body: 'We store your device FCM token to send instant job assignment alerts, OTP verification prompts, and payout/wallet updates. On logout, your device token is automatically removed.'
      },
      {
        heading: '4. Customer Privacy Obligations',
        body: 'Any customer contact number, address, or household detail visible during a job must be used exclusively for completing that service visit and must never be saved or shared outside the platform.'
      },
      {
        heading: '5. Support & Data Requests',
        body: 'For profile corrections, document updates, or data deletion inquiries, please contact your Vendor or email support@homebuddy24.in.'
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
