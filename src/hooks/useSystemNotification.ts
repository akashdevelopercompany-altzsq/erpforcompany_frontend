import { useCallback } from 'react';

export const useSystemNotification = () => {
    const triggerNotification = useCallback((title: string, options?: NotificationOptions) => {
        const vibratePattern = [200, 100, 200]; // Vibrate pattern for notifications

        const showNotification = () => {
            const notification = new Notification(title, {
                icon: '/logo192.png', // Assuming a logo exists, or default
                vibrate: vibratePattern,
                ...options
            } as any);

            // Trigger vibration manually if supported (for mobile/supported devices)
            if (navigator.vibrate) {
                navigator.vibrate(vibratePattern);
            }

            // Play a default system notification sound if desired, or rely on OS default
            // Browsers often block audio context without interaction, but Notification API usually handles standard alert sounds on OS level.
        };

        if (!('Notification' in window)) {
            console.warn('This browser does not support desktop notification');
            return;
        }

        if (Notification.permission === 'granted') {
            showNotification();
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then((permission) => {
                if (permission === 'granted') {
                    showNotification();
                }
            });
        }
    }, []);

    const requestPermission = useCallback(async () => {
        if (!('Notification' in window)) {
            console.warn('This browser does not support desktop notification');
            return false;
        }

        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }, []);

    return { triggerNotification, requestPermission };
};
