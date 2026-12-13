// Phone alerts only (D-082): no caching, so the app behaves the same with or without it.
self.addEventListener("push", (event) => {
  const data = event.data?.json() ?? {};
  event.waitUntil(
    self.registration.showNotification("IIUC Connect", {
      body: data.title ?? "Something changed.",
      icon: "/icons/icon-192.png",
      data: { link: data.link },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = event.notification.data?.link;
  // Only a path inside this site is opened.
  const path = typeof link === "string" && link.startsWith("/") && !link.startsWith("//") ? link : "/notifications";
  event.waitUntil(self.clients.openWindow(path));
});
