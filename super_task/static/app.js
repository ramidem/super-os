navigator.serviceWorker?.register("/sw.js");
// iOS Safari ignores user-scalable=no, so cancel its pinch gesture too.
document.addEventListener("gesturestart", (event) => event.preventDefault());

const openIds = () => [...document.querySelectorAll("details[data-keep][open]")].map((d) => d.id);
let kept = [];
document.addEventListener("htmx:beforeSwap", () => (kept = openIds()));
document.addEventListener("htmx:afterSettle", () => {
  for (const id of kept) document.getElementById(id)?.setAttribute("open", "");
});

const banner = document.getElementById("error");
document.addEventListener("htmx:beforeRequest", () => (banner.hidden = true));
for (const name of ["htmx:responseError", "htmx:sendError"]) {
  document.addEventListener(name, () => {
    banner.textContent = "Not saved. Reload the page and try again.";
    banner.hidden = false;
  });
}

// Pick up changes made through the API, but never wipe a note being typed.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !document.querySelector(".note[open]")) {
    htmx.ajax("GET", "/ui/board", { target: "#board", swap: "outerHTML" });
  }
});
