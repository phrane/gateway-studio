# Gateway Studio

True stereo binaural beat & Hemi-Sync acoustic studio with **Gateway Cues** phase markers, smooth **Auto-Morph** layer transitions, procedural Paul Kellet pink noise with an IEM warmth filter, and mobile **Eyes-Closed** PWA playback.

**Live PWA (GitHub Pages):** https://phrane.github.io/gateway-studio/

## Install on Phone (Pixel / Android & iPhone)

Once GitHub Pages is enabled, open the live URL on your phone:

- **Pixel / Android (Chrome):** Tap **Install App** in the app header (or Chrome menu `⋮` → **Add to Home screen → Install**).
- **iPhone (Safari):** Tap the **Share** button → **Add to Home Screen**.

After installing, the entire app (including styles and fonts) is cached locally and runs **100% offline / in Airplane Mode**.

## Mobile Screen-Timeout & Background Playback

Gateway Studio combines four mobile playback safeguards:

1. **Pre-scheduled Web Audio timeline:** When a Gateway Cues session starts, all upcoming phase chimes, ~4 s Auto-Morph frequency glides, and the final 5-second fade-out are scheduled directly on the Web Audio hardware clock (`audioCtx.currentTime`) so they stay on beat even if mobile JS timers throttle.
2. **Media Session & Android keepalive:** Plays a sub-audible 10-second looping media track alongside the pure stereo Web Audio graph and registers lock-screen metadata & controls (Play/Stop, Next Phase) without compromising L/R stereo separation.
3. **iOS silent-switch bypass:** Sets `navigator.audioSession.type = 'playback'` on Safari/iOS so sessions play even with the mute switch on.
4. **OLED Eyes-Closed Mode + Screen Wake Lock:** Acquires a Screen Wake Lock while playing and offers a pure-black `#000000` **Eyes-Closed** overlay (ideal on Pixel 9 & iPhone OLED screens — prevents screen timeout with minimal battery draw; tap to peek, hold 1 s or double-tap to exit).

## Documentation

- [Gateway Cues — Quick User Guide](docs/gateway-cues-guide.md)
