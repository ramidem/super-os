// Nothing is cached, so tasks are never stale. This only replaces the browser's offline error.
const offline = () =>
  new Response(
    '<!doctype html><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light dark">' +
      "<title>Super Task</title><p>Offline. Connect to your tailnet, then <a href=/>try again</a>.</p>",
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );

addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") event.respondWith(fetch(event.request).catch(offline));
});
