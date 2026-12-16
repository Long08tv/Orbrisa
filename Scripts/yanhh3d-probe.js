/*
 Long Browser TV — YanHH3D diagnostic probe

 Inject this script into the page's main frame and, where permitted by the
 browser, into same-origin child frames. It only reports DOM-visible player
 metadata and media events. It does not bypass DRM, CORS, login gates, or
 other access controls, and does not download media.

 Expected native bridge:
   window.webkit.messageHandlers.longBrowserDiagnostics.postMessage(payload)

 If the bridge is unavailable, diagnostics are written to console.
*/
(function () {
  "use strict";

  if (window.__longBrowserProbeInstalled) return;
  window.__longBrowserProbeInstalled = true;

  const bridge = (payload) => {
    const message = {
      app: "LongBrowserTV",
      page: location.href,
      time: new Date().toISOString(),
      ...payload
    };

    try {
      const handler =
        window.webkit &&
        window.webkit.messageHandlers &&
        window.webkit.messageHandlers.longBrowserDiagnostics;

      if (handler && typeof handler.postMessage === "function") {
        handler.postMessage(message);
      } else {
        console.info("[LongBrowserTV][Probe]", message);
      }
    } catch (error) {
      console.warn("[LongBrowserTV][Probe] bridge error", error);
    }
  };

  const safeURL = (value) => {
    try {
      return new URL(value, document.baseURI).href;
    } catch (_) {
      return String(value || "");
    }
  };

  const inspectVideo = (video, index) => {
    const sources = Array.from(video.querySelectorAll("source")).map((source) => ({
      src: safeURL(source.getAttribute("src")),
      type: source.getAttribute("type") || ""
    }));

    bridge({
      kind: "video-element",
      index,
      currentSrc: safeURL(video.currentSrc),
      src: safeURL(video.getAttribute("src")),
      poster: safeURL(video.getAttribute("poster")),
      readyState: video.readyState,
      networkState: video.networkState,
      paused: video.paused,
      duration: Number.isFinite(video.duration) ? video.duration : null,
      videoWidth: video.videoWidth,
      videoHeight: video.videoHeight,
      crossOrigin: video.crossOrigin || "",
      sources
    });

    [
      "loadstart", "loadedmetadata", "canplay", "playing",
      "waiting", "stalled", "suspend", "error", "ended"
    ].forEach((eventName) => {
      video.addEventListener(eventName, () => {
        bridge({
          kind: "video-event",
          event: eventName,
          currentSrc: safeURL(video.currentSrc),
          readyState: video.readyState,
          networkState: video.networkState,
          errorCode: video.error ? video.error.code : null,
          videoWidth: video.videoWidth,
          videoHeight: video.videoHeight
        });
      }, { passive: true });
    });
  };

  const scan = () => {
    const videos = Array.from(document.querySelectorAll("video"));
    videos.forEach((video, index) => {
      if (video.__longBrowserObserved) return;
      video.__longBrowserObserved = true;
      inspectVideo(video, index);
    });

    const frames = Array.from(document.querySelectorAll("iframe")).map((frame, index) => ({
      index,
      src: safeURL(frame.getAttribute("src")),
      title: frame.getAttribute("title") || "",
      allow: frame.getAttribute("allow") || "",
      sandbox: frame.getAttribute("sandbox") || ""
    }));

    bridge({
      kind: "page-scan",
      title: document.title,
      url: location.href,
      videoCount: videos.length,
      iframeCount: frames.length,
      frames
    });
  };

  document.addEventListener("click", (event) => {
    const target = event.target && event.target.closest
      ? event.target.closest("button, a, [role='button'], .play, .vjs-play-control")
      : null;

    if (!target) return;

    bridge({
      kind: "player-control-click",
      tag: target.tagName,
      text: (target.innerText || target.getAttribute("aria-label") || "")
        .trim().slice(0, 120),
      className: String(target.className || "").slice(0, 200),
      id: target.id || ""
    });

    // A delayed scan catches video elements created after a quality selection.
    setTimeout(scan, 500);
    setTimeout(scan, 1800);
  }, true);

  const observer = new MutationObserver(() => scan());
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  scan();
  setTimeout(scan, 1000);
  setTimeout(scan, 4000);

  bridge({ kind: "probe-installed", userAgent: navigator.userAgent });
})();
