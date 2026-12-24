// Filled in by vite.config.ts at build time.
const CACHE = 'mtg-companion-__VERSION__'
const FILES = ['__FILES__']
// Separate, so an app update doesn't throw away card images.
const IMAGES = 'card-images-v1'
const IMAGE_HOST = 'https://cards.scryfall.io'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('mtg-companion-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method === 'GET' && url.origin === IMAGE_HOST) return event.respondWith(image(event.request))
  if (event.request.method !== 'GET' || url.origin !== location.origin) return
  // Leave Cloudflare Access's own pages (/cdn-cgi/) alone.
  if (url.pathname.startsWith('/cdn-cgi/')) return
  const key = event.request.mode === 'navigate' ? '/' : event.request
  event.respondWith(caches.open(CACHE).then((cache) => cache.match(key)).then((hit) => hit ?? fetch(event.request)))
})

/** Each card image is downloaded once, then works offline. */
async function image(request) {
  const cache = await caches.open(IMAGES)
  const hit = await cache.match(request)
  if (hit) return hit
  const response = await fetch(request)
  if (response.ok) await cache.put(request, response.clone()).catch(() => {})
  return response
}
