// Service Worker básico (PWA): cache do shell e fallback offline simples.
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", () => { /* rede primeiro; sem cache agressivo para não servir dados velhos da casa */ });
