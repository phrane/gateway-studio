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

## Spoken Gateway Audio Cues & Simple / Advanced Views (v2.1)

Gateway Studio includes pre-rendered **Spoken Gateway Prompts** across all 7 phases (**Energy Conversion Box**, **Resonant Tuning**, **REBAL**, **Affirmation**, **Focus 10**, **Focus 12**, and **Return to C1**) alongside a streamlined **Simple** default dashboard and full **Advanced** studio view:

- **Simple (Default) & Advanced Views:** Opens in a clean, mobile-friendly **Simple** view for 1-tap **Standard Brainwaves**, **Hemi-Sync**, and **Gateway Guided Session** sessions; switch to **Advanced** anytime for the live waveform visualizer, 3-layer carrier/beat/gain matrix, Pink Noise Warmth & Surf LFO sliders, Entrainment Ramp, and 7-phase editor.
- **Dual Voices (Female & Male):** Choose between **Female · Hope** (`aai-hope`, default) and **Male · Montgomery** (`aai-montgomery`) — both rendered at a calm, unhurried `0.86×` tempo with `1.3×` breathing pauses and precached offline in `sw.js` (`gateway-studio-v4`).
- **Gentle Defaults & Three Cue Modes:** Defaults to **Voice Only** at a soft **40%** voice level, with **Chime + Voice** (+1.0 s delay) and **Chimes Only** selectable anytime.
- **Zero Binaural Crosstalk & Over-Ear / Bluetooth Warmth:** Spoken clips are strictly **mono** (64 kbps MP3, 44.1 kHz) routed through a warm `7.5 kHz` low-pass filter straight into `masterGain`, completely bypassing `ChannelMergerNode(2)`.
- **Smooth Auto-Morph Ascent & Bed Auto-Ducking:** Calmer Theta-leaning Prep waves (`2.5 / 5.0 / 6.0 Hz`), a gentle `12 s` settle into Focus 10, a silky `25 s` ease-in-out "elevator ascent" into Focus 12 and Return to C1, and subtle bed auto-ducking (`1.0 → 0.72` over `0.4 s`, release over `0.8 s`) — all pre-scheduled on `audioCtx.currentTime`.
- **Re-generating Voice Cues Locally:** Build-time generation with zero client-side API keys via [`scripts/generate_voice_cues.mjs`](scripts/generate_voice_cues.mjs).

## Documentation

- [Gateway Cues — Quick User Guide](docs/gateway-cues-guide.md)
- [Gateway Voice Scripts](docs/gateway-voice-scripts.md)
- [Workspace Architecture & Rules](AGENTS.md)
