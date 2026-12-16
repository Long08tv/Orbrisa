# Long Browser TV — starter package

**Target:** Apple TV 4K Gen 5 (A15), tvOS 18  
**Build host:** GitHub Actions (macOS runner)  
**Install:** unsigned IPA → PlumeSign on Windows 10  
**Initial test page:** YanHH3D — Tiên Nghịch, episode 171  
**Requested selection:** Thuyết minh 4K V1

## Important architecture decision

This package is a **customization starter for the existing Orbrisa project**, not a standalone replacement browser yet.

tvOS does not provide a public Safari/WebKit browser framework for third-party apps. Orbrisa already implements its browser using a private runtime-loaded WebKit approach and includes AVPlayer plus a VLC fallback. Rebuilding that browser engine from scratch would be a much larger and less reliable first step.

The safest first milestone is therefore:

1. Fork `https://github.com/fdm96/Orbrisa`.
2. Add the workflow and diagnostic probe from this package to your fork.
3. Build an unsigned IPA on GitHub Actions.
4. Test the YanHH3D episode page and collect diagnostic output.
5. Use those results to make a targeted change to Orbrisa's video capture / iframe handling.

This starter does **not** claim to have fixed YanHH3D playback yet. It creates the repeatable build pipeline and the first diagnostic tool.

## Files

- `.github/workflows/build-unsigned-ipa.yml` — manual GitHub Actions build.
- `Scripts/yanhh3d-probe.js` — page diagnostic probe. It reports video elements, source types, iframe URLs and playback events; it does not bypass DRM or extract protected media.
- `Scripts/LongBrowserTVDefaults.swift` — app identity and initial test target constants.
- `Docs/YANHH3D-TEST-PLAN.md` — repeatable test procedure.
- `Docs/INTEGRATION-NOTES.md` — where the probe should be connected in Orbrisa.

## Step 1 — Fork Orbrisa

On Windows 10:

1. Open `https://github.com/fdm96/Orbrisa`.
2. Sign in to GitHub.
3. Click **Fork** and create your own copy.
4. In your fork, choose **Add file → Upload files**.
5. Upload the contents of this ZIP, keeping the folder structure.
6. Commit the changes to your fork's `main` branch.

Do not upload any Apple ID password, certificate private key, provisioning profile, or other signing secret to GitHub.

## Step 2 — Run the build

1. Open your fork on GitHub.
2. Select **Actions**.
3. Select **Long Browser TV — Build unsigned tvOS IPA**.
4. Click **Run workflow**.
5. Wait for the job to finish.
6. Open the completed run and download the `LongBrowserTV-unsigned-ipa` artifact.

The workflow invokes Orbrisa's own `scripts/make-ipa.sh`. The upstream project currently documents Xcode 26+ and tvOS 17+ as its build/runtime baseline. GitHub-hosted macOS runner availability can change; if `macos-26` is unavailable for your account/repository, change the runner to `macos-15` and check the Xcode version installed there.

## Step 3 — Sign and install with PlumeSign

1. Extract the downloaded artifact.
2. Locate the `.ipa`.
3. Sign it with the same Apple ID / PlumeSign setup you already used.
4. Install it on your Apple TV.
5. Do not delete your existing Orbrisa installation until the new build has been tested.

**Bundle ID warning:** If the fork still uses Orbrisa's original bundle identifier, installing the fork may update/replace the existing Orbrisa app. To keep both apps side-by-side, the Xcode project bundle identifier and any extension identifiers must be changed consistently. Do not change only the IPA filename.

## What happens next

The first build is a baseline build. After confirming it installs, the next development step is to connect `Scripts/yanhh3d-probe.js` to Orbrisa's page-script injection point and collect logs from the episode page. The website exposes separate choices including `Thuyết minh 4k V1` and `Thuyết minh 4k V2`; the requested first test is `Thuyết minh 4k V1`.

Episode page:
https://yanhh3d.ee/tu-tien/tien-nghich/tap-171.html

The page's actual media URL is generated dynamically by its player. Do not hardcode a guessed `.m3u8` URL. The probe is intended to reveal what the browser can legitimately observe after the user selects the requested quality/audio option.

## Limitations

- This package has not been compiled against your GitHub fork in this session.
- A successful unsigned build does not guarantee that YanHH3D will play.
- 4K playback depends on the stream actually being 4K, its codec/profile, network throughput and Apple TV decoder support.
- If the site uses DRM or a protected cross-origin player, the app must respect those protections; this project will not bypass DRM, login checks, paywalls or access controls.
