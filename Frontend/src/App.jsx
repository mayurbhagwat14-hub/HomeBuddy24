import React, { useEffect } from 'react'; // Updated index to .jsx
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import AppRoutes from './routes';
import { SocketProvider } from './context/SocketContext';
import { CartProvider } from './context/CartContext';
import { StoreCartProvider } from './context/StoreCartContext';
import { CityProvider } from './context/CityContext';
import { initializePushNotifications, setupForegroundNotificationHandler } from './services/pushNotificationService';
import { LocationPermissionChecker } from './components/common';

function App() {
  // Initialize push notifications on app load
  useEffect(() => {
    initializePushNotifications();

    // Setup foreground notification handler
    setupForegroundNotificationHandler((payload) => {
      // console.log('📬 Notification received:', payload);

      // Dispatch update events for listening components to refresh UI
      window.dispatchEvent(new Event('vendorJobsUpdated'));
      window.dispatchEvent(new Event('vendorStatsUpdated'));
      window.dispatchEvent(new Event('workerJobsUpdated'));
      window.dispatchEvent(new Event('userBookingsUpdated'));
      window.dispatchEvent(new Event('storeOrderUpdated'));

      // Also dispatch generic one if needed
      window.dispatchEvent(new Event('appNotificationReceived'));

      const data = payload?.data || {};
      const notification = payload?.notification || {};
      const title = notification.title || data.title || 'HomeBuddy24';
      const body = notification.body || data.body || '';
      const type = data.type || data.notificationType || '';

      // Show toast + OS notification for test pushes (or when permission is granted)
      if (type === 'test') {
        if (body || title) {
          toast(body || title, { icon: '🔔', duration: 3000 });
        }
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          const notifOptions = {
            body: body || 'Push notifications are working!',
            icon: '/HomeBuddy24-logo.png',
            badge: '/HomeBuddy24-logo.png',
            tag: `test-push-${Date.now()}`,
            data
          };
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistration().then((reg) => {
              if (reg) {
                reg.showNotification(title, notifOptions);
              } else {
                new Notification(title, notifOptions);
              }
            }).catch(() => {
              new Notification(title, notifOptions);
            });
          } else {
            new Notification(title, notifOptions);
          }
        }
      }
    });
  }, []);

  return (
    <BrowserRouter>
      <SocketProvider>
        <CityProvider>
          <CartProvider>
            <StoreCartProvider>
              <div className="App">
                <AppRoutes />
                <LocationPermissionChecker />
                <Toaster
                  position="top-center"
                  reverseOrder={false}
                  toastOptions={{
                    duration: 2000, // Global default (reduced from 3000)
                    style: {
                      background: '#333',
                      color: '#fff',
                      borderRadius: '10px',
                      padding: '12px 20px',
                    },
                    success: {
                      duration: 1000, // 1 second as requested
                      style: {
                        background: '#10B981',
                      },
                    },
                    error: {
                      duration: 2000, // Reduced from 4000
                      style: {
                        background: '#EF4444',
                      },
                    },
                  }}
                />
              </div>
            </StoreCartProvider>
          </CartProvider>
        </CityProvider>
      </SocketProvider>
    </BrowserRouter>
  );
}

export default App;
