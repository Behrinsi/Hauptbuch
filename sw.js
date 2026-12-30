/* Diese Datei hat zwei Aufgaben. Welche gilt, entscheidet der Bereich, für den der Browser sie eingetragen hat:
   1. Für „Beleg" (erfassen.html) hebt sie die zuletzt geladene Fassung der Seite auf. So öffnet sich „Beleg" auf dem iPhone auch ohne Internet.
      Aufgehoben wird nur das Programm, nie ein Beleg oder eine Angabe daraus. Mit Internet kommt immer die neueste Fassung.
   2. Für den ganzen Ordner lag hier einmal der Service Worker einer anderen App. Wo er noch eingetragen ist, meldet er sich ab.
      Das Hauptbuch selbst benutzt keinen. Gespeicherte Daten und Belege bleiben unberührt. Bitte im Repository lassen. */
const BELEG=/\/erfassen\.html$/.test(new URL(self.registration.scope).pathname);
const LAGER='beleg-seite', SEITE=new URL('erfassen.html',self.location.href).href, GEDULD=3000;

/* Aus dem Netz holen und nur eine vollständige Seite aufheben, keine Fehlerseite */
async function ausNetz(){
  const r=await fetch(SEITE,{cache:'no-cache'});
  if(!r.ok||r.redirected) throw new Error('Antwort '+r.status);
  if(!/<\/html>\s*$/.test(await r.clone().text())) throw new Error('Seite unvollständig'); /* bewusst keine Prüfung auf eine Fassung: Auch der Weg zurück muss offen bleiben */
  await (await caches.open(LAGER)).put(SEITE,r.clone());
  return r;
}
/* Netz zuerst. Antwortet es nicht binnen drei Sekunden oder gar nicht, kommt die aufgehobene Fassung; die neue liegt dann für den nächsten Start bereit. */
async function seite(e){
  const netz=ausNetz(); e.waitUntil(netz.catch(()=>{}));
  let da=null; try{ da=await (await caches.open(LAGER)).match(SEITE); }catch(x){}
  if(!da) return netz.catch(()=>fetch(e.request));
  return Promise.race([netz.catch(()=>da),new Promise(r=>setTimeout(()=>r(da),GEDULD))]);
}
self.addEventListener('install',e=>{ self.skipWaiting(); if(BELEG) e.waitUntil(ausNetz()); });
self.addEventListener('activate',e=>e.waitUntil(BELEG?self.clients.claim():self.registration.unregister()));
self.addEventListener('fetch',e=>{ if(BELEG&&e.request.mode==='navigate'&&e.request.method==='GET') e.respondWith(seite(e)); });
