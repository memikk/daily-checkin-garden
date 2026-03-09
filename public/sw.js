self.addEventListener('push', function (event) {
    if (event.data) {
        try {
            const data = event.data.json();
            const title = data.title || 'Auracale Reminder';
            const options = {
                body: data.body || "It's time for your daily perspective.",
                icon: '/vite.svg', // Update to actual app icon if present
                badge: '/vite.svg',
                vibrate: [200, 100, 200, 100, 200, 100, 200],
                data: {
                    url: data.url || '/'
                }
            };

            event.waitUntil(
                self.registration.showNotification(title, options)
            );
        } catch (e) {
            // fallback if not json
            event.waitUntil(
                self.registration.showNotification('Auracale', {
                    body: event.data.text()
                })
            );
        }
    }
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
            const urlToOpen = event.notification.data.url || '/';
            for (let i = 0; i < clientList.length; i++) {
                const client = clientList[i];
                if (client.url.includes(urlToOpen) && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(urlToOpen);
            }
        })
    );
});
