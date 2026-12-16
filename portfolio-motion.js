(() => {
  "use strict";
  const video = document.querySelector("#hero-video");
  const toggle = document.querySelector("#motion-toggle");
  const hero = video?.closest(".hero");
  if (!video || !toggle || !hero || !window.matchMedia) return;
  const root = document.documentElement;
  const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const key = "portfolio-motion-setting-v1";
  let preference, visible = true, badMedia = false, loaded = false;
  try { preference = localStorage.getItem(key); } catch {}
  // Respect the system default until the visitor explicitly chooses otherwise.
  let enabled = preference === "off" ? false : !lessMotion.matches;
  function update() {
    root.dataset.motion = enabled ? "playing" : "paused";
    toggle.textContent = enabled ? "Pause motion" : "Play motion";
    toggle.setAttribute("aria-label", toggle.textContent);
    toggle.setAttribute("aria-pressed", String(!enabled));
    toggle.hidden = false;
    if (!enabled || !visible || document.hidden || badMedia) {
      video.autoplay = false;
      video.pause();
      return;
    }
    if (!loaded) {
      loaded = true;
      video.muted = true;
      const formats = [[video.dataset.src, "video/mp4"], [video.dataset.webm, "video/webm"]];
      formats.filter(([path]) => path).forEach(([path, type]) => {
        const source = document.createElement("source");
        source.src = path;
        source.type = type;
        video.append(source);
      });
      video.lastElementChild?.addEventListener("error", () => { badMedia = true; video.hidden = true; });
      video.load();
    }
    video.autoplay = true;
    // CSS animation remains available if a browser policy blocks video autoplay.
    video.play().catch(() => {});
  }
  video.addEventListener("error", () => { badMedia = true; video.hidden = true; });
  toggle.addEventListener("click", () => {
    enabled = !enabled;
    preference = enabled ? "on" : "off";
    try { localStorage.setItem(key, preference); } catch {}
    update();
  });
  lessMotion.addEventListener("change", event => { enabled = !event.matches && preference !== "off"; update(); });
  document.addEventListener("visibilitychange", update);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      hero.toggleAttribute("data-offscreen", !visible);
      update();
    });
    observer.observe(hero);
  }
  update();
})();
