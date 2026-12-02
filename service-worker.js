const CACHE_NAME = "avlok-cache-v12";

const FILES_TO_CACHE = [
"./",
"./index.html",
"./manifest.json"
];

// Install
self.addEventListener("install", event => {
event.waitUntil(
caches.open(CACHE_NAME).then(cache => {
return cache.addAll(FILES_TO_CACHE);
})
);

self.skipWaiting();

});

// Activate
self.addEventListener("activate", event => {
event.waitUntil(
caches.keys().then(keys => {
return Promise.all(
keys
.filter(key => key !== CACHE_NAME)
.map(key => caches.delete(key))
);
})
);

self.clients.claim();

});

// Fetch
self.addEventListener("fetch", event => {
if (event.request.method !== "GET") return;

const url = new URL(event.request.url);

// HTML pages: Network first
if (event.request.mode === "navigate" ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith("/")) {

    event.respondWith(
        fetch(event.request)
            .then(response => {
                const copy = response.clone();

                caches.open(CACHE_NAME).then(cache => {
                    cache.put(event.request, copy);
                });

                return response;
            })
            .catch(() => caches.match(event.request))
    );

    return;
}

// Other files
event.respondWith(
    caches.match(event.request).then(cached => {
        return cached || fetch(event.request);
    })
);

});
