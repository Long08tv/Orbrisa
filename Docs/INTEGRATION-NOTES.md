# Integration notes for the Orbrisa fork

This is a diagnostic overlay. It is intentionally not wired into the app target automatically because Orbrisa's browser implementation is Objective-C and its exact injection API can change between revisions.

## Integration goal

1. Inject `Scripts/yanhh3d-probe.js` after the page's document start / document end script setup.
2. Register a script message handler named `longBrowserDiagnostics` in the same runtime bridge used by Orbrisa's existing page scripts.
3. Forward each message to the app log with a stable prefix:
   `[LongBrowserTV][Probe]`.
4. Keep the existing Orbrisa stream capture and AVPlayer/VLC playback pipeline unchanged for the first diagnostic build.
5. Test the episode page and collect logs before implementing any special-case YanHH3D handling.

## Important web-platform constraints

- A parent-page script cannot inspect the DOM of a cross-origin iframe due to the browser same-origin policy.
- A `<video>` element's `currentSrc` may be empty or unhelpful when a site uses Media Source Extensions.
- A page label saying "4K" does not prove that the delivered stream is 3840×2160.
- Native AVPlayer support depends on the actual HLS/DASH format, codecs, encryption and device support.
- Do not hardcode a media URL guessed from the page source.
- Do not bypass DRM, authentication, CORS or access restrictions.

## Branding

For the first build, keep the upstream project structure and bundle configuration intact. Change the display name and bundle identifiers only after the baseline build works. If you change identifiers, update the main app and Top Shelf extension consistently.
