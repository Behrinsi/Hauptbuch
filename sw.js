/* Das Hauptbuch benutzt keinen Service Worker. Unter diesem Namen lag hier einmal der einer anderen App.
   Wo er noch eingetragen ist, lädt der Browser diese Fassung, und der Eintrag meldet sich selbst ab.
   Gespeicherte Daten und Belege bleiben unberührt. Bitte im Repository lassen. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()));
