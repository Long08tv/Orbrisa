# YanHH3D test plan — Tiên Nghịch tập 171

Test page:
`https://yanhh3d.ee/tu-tien/tien-nghich/tap-171.html`

## Required manual test

1. Open the episode page in Long Browser TV.
2. Select **Thuyết minh 4k V1** on the website itself.
3. Wait for the player to load.
4. Press the page's Play button once.
5. Record whether the page creates a `<video>` element.
6. Record whether a video event reaches `playing`, `waiting`, or `error`.
7. Record whether the player is inside an iframe and whether that iframe is cross-origin.
8. If the browser offers native fullscreen / choose-video UI, record whether it appears.

## Interpretation

- `videoCount: 0`, `iframeCount > 0`: the player may be embedded; the parent page cannot inspect a cross-origin iframe's DOM. The browser needs a supported frame-level observation path or a user-visible open-in-player route.
- `videoCount > 0`, `currentSrc` empty: the site may use Media Source Extensions or a JavaScript player that does not expose a direct URL in `currentSrc`.
- `loadedmetadata` then `error`: inspect the media error code and codec/container support. Do not assume the stream is 4K merely because the site labels it 4K.
- `playing` occurs but native playback UI does not appear: investigate Orbrisa's page-action / popup coordinator rather than the decoder.
- No click event is reported: inspect remote cursor hit-testing and overlays before changing AVPlayer code.

## What to send back

Send:
- A photo of the TV showing the episode page after selecting Thuyết minh 4k V1.
- The probe messages beginning with `page-scan`, `video-element`, `video-event`, and `player-control-click`.
- Any Orbrisa console lines beginning with `[MediaCapture]`, `[VideoChoice]`, or `[AdDbg]`.

Do not send Apple ID passwords, certificate files, private keys, or provisioning profiles.
