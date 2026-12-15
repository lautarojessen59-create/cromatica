/* CROMÁTICA service worker — offline-first after the first visit. */
const BUILD = '344de01ca2'
const CACHE = `cromatica-${BUILD}`
const PRECACHE = './precache.json'

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const res = await fetch(PRECACHE, { cache: 'no-store' })
      const list = await res.json()
      const cache = await caches.open(CACHE)
      // addAll rejects the whole batch on a single 404, so go one by one
      await Promise.all(list.map(async (url) => {
        try {
          const r = await fetch(url, { cache: 'reload' })
          if (r.ok) await cache.put(url, r)
        } catch (e) { /* a missing optional asset must not break install */ }
      }))
    } catch (e) { /* offline install: nothing to precache */ }
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith('cromatica-') && k !== CACHE).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req)
        const cache = await caches.open(CACHE)
        cache.put('./index.html', fresh.clone())
        return fresh
      } catch (e) {
        const cache = await caches.open(CACHE)
        return (await cache.match('./index.html')) || Response.error()
      }
    })())
    return
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const hit = await cache.match(req, { ignoreSearch: true })
    if (hit) return hit
    try {
      const fresh = await fetch(req)
      if (fresh.ok && fresh.type === 'basic') cache.put(req, fresh.clone())
      return fresh
    } catch (e) {
      return Response.error()
    }
  })())
})
