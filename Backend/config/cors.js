// Shared CORS configuration for Express and Socket.io
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const staticOrigins = [
  'https://www.homebuddy.in',
  'https://homebuddy.in',
  'https://api.homebuddy.in',
  'https://home-buddy24-omega.vercel.app',
  'https://k2pure.in',
  'https://www.k2pure.in'
];

// FRONTEND_URL / CORS_ORIGINS may hold comma-separated origins
const envOrigins = [process.env.FRONTEND_URL, process.env.CORS_ORIGINS]
  .filter(Boolean)
  .flatMap((v) => v.split(','))
  .map((o) => o.trim().replace(/\/+$/, '')) // strip trailing slash
  .filter(Boolean);

const allowedOrigins = new Set([...staticOrigins, ...envOrigins]);

const allowedPatterns = [
  // Local development on any port (localhost, 127.0.0.1, LAN IPs for mobile testing)
  /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/,
  /^https?:\/\/(192\.168|10)\.\d{1,3}\.\d{1,3}(\.\d{1,3})?(:\d+)?$/,
  /^https?:\/\/172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}(:\d+)?$/,
  // Any subdomain of homebuddy.in / k2pure.in
  /^https:\/\/([a-z0-9-]+\.)*k2pure\.in$/,
  /^https:\/\/([a-z0-9-]+\.)*homebuddy\.in$/,
  // Vercel deployments / previews
  /^https:\/\/[a-z0-9-]+\.vercel\.app$/,
  // Capacitor / Ionic mobile webviews
  /^(capacitor|ionic):\/\/localhost$/
];

const isOriginAllowed = (origin) => {
  // Requests without Origin (curl, mobile apps, server-to-server, same-origin)
  if (!origin) return true;
  const normalized = origin.replace(/\/+$/, '');
  return allowedOrigins.has(normalized) || allowedPatterns.some((re) => re.test(normalized));
};

const originHandler = (origin, callback) => {
  if (isOriginAllowed(origin)) return callback(null, true);
  console.warn('[CORS] Blocked origin:', origin);
  // Do NOT pass an Error here: that turns the response into a 500 without CORS headers.
  return callback(null, false);
};

const corsOptions = {
  origin: originHandler,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
  // allowedHeaders omitted on purpose: the cors package reflects whatever headers
  // the browser asks for in the preflight, so custom headers never get rejected.
  exposedHeaders: ['Content-Disposition', 'Content-Length'],
  maxAge: 86400, // cache preflight for 24h
  optionsSuccessStatus: 204
};

module.exports = { corsOptions, isOriginAllowed, originHandler };
