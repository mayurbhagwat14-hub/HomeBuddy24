/**
 * Push Notification Service
 * Handles FCM token registration and notification handling
 */

import { messaging, getToken, onMessage } from '../firebase';

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

/**
 * Check if running inside Flutter WebView
 * @returns {boolean}
 */
function isFlutterWebView() {
  return !!(window.flutter_inappwebview && window.flutter_inappwebview.callHandler);
}

/**
 * Get the current platform type
 * @returns {'web' | 'mobile'}
 */
function getPlatformType() {
  return isFlutterWebView() ? 'mobile' : 'web';
}

/**
 * Register service worker for push notifications
 * @returns {Promise<ServiceWorkerRegistration>}
 */
async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
      // console.log('✅ Service Worker registered:', registration.scope);
      return registration;
    } catch (error) {
      // console.error('❌ Service Worker registration failed:', error);
      throw error;
    }
  } else {
    throw new Error('Service Workers are not supported in this browser');
  }
}

/**
 * Request notification permission from user
 * @returns {Promise<boolean>}
 */
async function requestNotificationPermission() {
  if ('Notification' in window) {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      // console.log('✅ Notification permission granted');
      return true;
    } else {
      // console.log('❌ Notification permission denied');
      return false;
    }
  }
  // console.log('❌ Notifications not supported');
  return false;
}

/**
 * Get FCM token from Firebase
 * @returns {Promise<string|null>}
 */
async function getFCMToken() {
  try {
    if (!messaging) {
      // console.error('Firebase messaging not initialized');
      return null;
    }

    const registration = await registerServiceWorker();
    await registration.update(); // Update service worker

    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration
    });

    if (token) {
      // console.log('✅ FCM Token obtained:', token.substring(0, 20) + '...');
      return token;
    } else {
      // console.log('❌ No FCM token available');
      return null;
    }
  } catch (error) {
    // console.error('❌ Error getting FCM token:', error);
    throw error;
  }
}

/**
 * Get FCM token from Flutter WebView bridge when running inside native app shell
 * @returns {Promise<string|null>}
 */
async function getNativeBridgeFCMToken() {
  if (!isFlutterWebView()) return null;
  const handlerNames = ['getFcmToken', 'getFCMToken', 'getPushToken', 'getFirebaseToken'];
  for (const handlerName of handlerNames) {
    try {
      const raw = await window.flutter_inappwebview.callHandler(handlerName);
      const candidate = typeof raw === 'string'
        ? raw.trim()
        : (raw?.token || raw?.fcmToken || raw?.data || '').toString().trim();
      if (candidate.length >= 20) {
        return candidate;
      }
    } catch {
      // Try next handler
    }
  }
  return null;
}

/**
 * Read the login token from sessionStorage or localStorage (same order as services/api.js)
 */
function getAuthToken(key) {
  return sessionStorage.getItem(key) || localStorage.getItem(key);
}

/**
 * Get auth token key and FCM route prefix for userType
 */
function getFCMConfigForUserType(userType = 'user') {
  switch (userType) {
    case 'vendor':
      return { prefix: '/vendors/fcm-tokens', authTokenKey: 'vendorAccessToken' };
    case 'worker':
      return { prefix: '/workers/fcm-tokens', authTokenKey: 'workerAccessToken' };
    case 'user':
    default:
      return { prefix: '/users/fcm-tokens', authTokenKey: 'accessToken' };
  }
}

/**
 * Register FCM token with backend
 * @param {string} userType - 'user', 'vendor', or 'worker'
 * @param {boolean} forceUpdate - Force token update
 * @returns {Promise<string|null>}
 */
async function registerFCMToken(userType = 'user', forceUpdate = false) {
  try {
    const platform = getPlatformType();
    const storageKey = `fcm_token_${userType}_${platform}`;
    const savedToken = localStorage.getItem(storageKey);
    if (savedToken && !forceUpdate) {
      return savedToken;
    }

    let token = null;
    if (platform === 'mobile') {
      token = await getNativeBridgeFCMToken();
    }

    if (!token) {
      const hasPermission = await requestNotificationPermission();
      if (!hasPermission) {
        return null;
      }
      token = await getFCMToken();
    }

    if (!token) {
      return null;
    }

    const { prefix, authTokenKey } = getFCMConfigForUserType(userType);
    const authToken = getAuthToken(authTokenKey);
    if (!authToken) {
      return null;
    }

    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
    const response = await fetch(`${baseUrl}${prefix}/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        token,
        platform
      })
    });

    if (response.ok) {
      localStorage.setItem(storageKey, token);
      return token;
    }
    return null;
  } catch (error) {
    console.error('[FCM] Error registering FCM token:', error);
    return null;
  }
}

/**
 * Remove FCM token from backend (removes specific token for current device)
 * @param {string} userType - 'user', 'vendor', or 'worker'
 */
async function removeFCMToken(userType = 'user') {
  try {
    // Detect platform automatically
    const platform = getPlatformType();
    const storageKey = `fcm_token_${userType}_${platform}`;
    const tokenToRemove = localStorage.getItem(storageKey);
    const { prefix, authTokenKey } = getFCMConfigForUserType(userType);
    const authToken = getAuthToken(authTokenKey);

    if (authToken) {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
      if (tokenToRemove) {
        await fetch(`${baseUrl}${prefix}/remove`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          },
          body: JSON.stringify({
            token: tokenToRemove,
            platform
          })
        });
      } else {
        await fetch(`${baseUrl}${prefix}/remove-all`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
          },
          body: JSON.stringify({ platform })
        });
      }
      console.log(`[FCM] ✅ Token removed from backend`);
    }

    // Always remove from local storage
    localStorage.removeItem(storageKey);
    localStorage.removeItem(`fcm_token_${userType}_web`);
    console.log(`[FCM] Token cleared from localStorage`);
  } catch (error) {
    console.error('[FCM] Error removing FCM token:', error);
    // Ensure local cleanup happens even on error
    const platform = getPlatformType();
    const storageKey = `fcm_token_${userType}_${platform}`;
    localStorage.removeItem(storageKey);
  }
}

/**
 * Setup foreground notification handler
 * @param {Function} handler - Custom handler function
 */
function setupForegroundNotificationHandler(handler) {
  if (!messaging) {
    // console.error('Firebase messaging not initialized');
    return;
  }

  onMessage(messaging, (payload) => {
    // console.log('📬 Foreground message received:', payload);

    const data = payload.data || {};
    const notification = payload.notification || {};

    // Use notification fields first, then data fields as fallback (for data-only messages)
    const title = notification.title || data.title || 'New Notification';
    const body = notification.body || data.body || '';
    const icon = notification.icon || data.icon || '/k2pure-logo.png';
    const type = data.type || data.notificationType || 'default';

    // Call custom handler (e.g. for toast)
    if (handler) {
      handler(payload);
    }
  });
}

/**
 * Initialize push notifications
 * Call this on app load
 */
async function initializePushNotifications() {
  try {
    if (!('serviceWorker' in navigator)) {
      // console.log('Service workers not supported');
      return;
    }

    if (!('Notification' in window)) {
      // console.log('Notifications not supported');
      return;
    }

    await registerServiceWorker();
    // console.log('✅ Push notifications initialized');
  } catch (error) {
    // console.error('Error initializing push notifications:', error);
  }
}

/**
 * Ensure FCM token is saved and trigger a test push notification from backend
 * @param {string} userType - 'user', 'vendor', or 'worker'
 * @returns {Promise<Object>}
 */
async function sendTestPushNotification(userType = 'user') {
  const platform = getPlatformType();
  const { prefix, authTokenKey } = getFCMConfigForUserType(userType);
  const authToken = getAuthToken(authTokenKey);

  if (!authToken) {
    throw new Error('Please log in to test push notifications.');
  }

  // Ensure current device FCM token is registered in DB before testing
  const token = await registerFCMToken(userType, true);
  if (!token) {
    throw new Error('Notification permission denied or FCM token unavailable. Please allow notifications in browser settings.');
  }

  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const response = await fetch(`${baseUrl}${prefix}/test`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    },
    body: JSON.stringify({ platform })
  });

  const data = await response.json();
  if (!response.ok || !data?.success) {
    throw new Error(data?.message || data?.error || 'Failed to send test notification.');
  }

  return data;
}

export {
  initializePushNotifications,
  registerFCMToken,
  removeFCMToken,
  sendTestPushNotification,
  setupForegroundNotificationHandler,
  requestNotificationPermission,
  getFCMToken
};
