# Gateway Studio — Workspace Rules & Architecture Guide

This workspace contains **Gateway Studio**, an offline-ready Web Audio binaural beat and Hemi-Sync meditation PWA designed for eyes-closed Gateway practice on mobile (Pixel 9 Android Chrome & iPhone Safari Home Screen PWA) and desktop, tuned for high-sensitivity hybrid IEMs (e.g. KZ ZS10 Pro 2 on `1110` tuning pins).

## Project Files

* `index.html` — Primary self-contained application (HTML, inlined Inter & JetBrains Mono WOFF2 fonts, precompiled Tailwind CSS v3.4.19, custom styles, and Web Audio synthesis engine).
* `manifest.webmanifest` — Standalone PWA manifest (`#080a17` theme/background, `any` + `maskable` icons).
* `sw.js` — Offline-first Service Worker precaching the app shell, icons, manifest, and spoken voice cues for 100% Airplane Mode playback.
* `icons/` — Custom palette SVG favicon, 192/512/maskable PNG app icons, and 180×180 `apple-touch-icon.png`.
* `audio/01_ecb.mp3` – `audio/07_return_c1.mp3` — Pre-rendered 64 kbps mono spoken Gateway cues (Extended Guided scripts via AssemblyAI `assemblyai-tts-1-1`, voice `aai-hope`, gentle `0.92×` tempo).
* `scripts/generate_voice_cues.mjs` — Build-time local TTS generator script (reads `ASSEMBLYAI_API_KEY` from environment only; never shipped to browser).
* `docs/gateway-cues-guide.md` — Standalone user documentation mirroring the in-app Quick-Start Guide modal.
* `docs/gateway-voice-scripts.md` — Original, copyright-safe spoken scripts (Short Anchor and Extended Guided variants) across all seven Gateway phases.
* `AGENTS.md` — Always-active workspace rules and architecture guide.

## Non-Negotiable Architecture Rules

1. **Offline PWA & Self-Contained Compatibility:**
   * Deployed as an offline-capable **PWA** on GitHub Pages (`main` branch, root `/` with `.nojekyll`). Every new static asset (including `/audio/*.mp3` voice cues) MUST be listed in `sw.js` `PRECACHE_URLS` with a bumped `CACHE_NAME`.
   * Never introduce runtime CDN dependencies (no Tailwind Play CDN, no external Google Fonts links).
2. **Strict Stereo Isolation (`ChannelMergerNode`):**
   * Always route left and right binaural oscillators strictly through `audioCtx.createChannelMerger(2)` (`leftGain -> ch 0`, `rightGain -> ch 1`). Never replace this with `StereoPannerNode` or introduce L/R crosstalk.
3. **Click-Free Synthesis & IEM Gain Staging:**
   * Always recreate oscillators cleanly on Start, use a `1.2 s` fade-in and `0.8 s`–`5.0 s` fade-out on `transportGain`, and use `setTargetAtTime()` for smooth live parameter adjustments.
   * Keep the quadratic master volume curve (`masterVol * masterVol * 0.85`) for fine low-level control on high-sensitivity IEMs.
   * Route live Gateway chimes and voice prompts through `masterGain` while playing (and match the quadratic master curve during standby auditions), disconnecting all transient nodes on `onended`.
4. **Seamless Pink Noise & Warmth Filter:**
   * Keep the Paul Kellet pink noise generator's `1024`-sample IIR warm-up and `2048`-sample equal-power overlap-add loop crossfade.
   * Keep the logarithmic low-pass **Noise Warmth** cutoff (`250 Hz` – `6000 Hz`, defaulting near `950 Hz`) and `~0.09 Hz` Ocean Surf Swell LFO.
5. **Drift-Free Clocks & Mobile Background Playback:**
   * Measure all elapsed durations (Gateway phases, header session timer, Entrainment Ramp) from `audioCtx.currentTime` via `getClockSec()`.
   * Pre-schedule upcoming Gateway phase chimes, spoken cues, bed auto-ducking envelopes, `~4 s` Auto-Morph frequency glides, and the final `5 s` fade-out directly onto `audioCtx.currentTime` so Android Doze / screen-off throttling cannot drop transitions.
   * Keep the pure stereo Web Audio destination path intact alongside the 10-second sub-audible (`-130 dBFS`) looping `<audio>` keepalive + `MediaSession` metadata/actions, iOS `navigator.audioSession.type = 'playback'`, Screen Wake Lock, and pure-black `#000000` Immersive Fullscreen Eyes-Closed OLED mode (`requestFullscreen({ navigationUI: 'hide' })` + dynamic `theme-color`).
6. **Gateway Phase Markers & Non-Destructive Auto-Morph:**
   * Track the active phase by `gatewayActivePhaseId` (never array index).
   * Update per-tick countdowns and progress bar fills via lightweight in-place DOM updates (`updateGatewayProgressUI`) so phase card buttons never drop clicks or keyboard focus.
   * Auto-Morph must only glide `carrier` and `beat` frequencies — never un-mute muted layers or overwrite user `gain`, `noiseVol`, or `noiseWarmth`.
   * Snapshot pre-session frequencies before Auto-Morph and restore them on stop or when Auto-Morph is toggled off; keep `hasModifiedSettings()` comparing against the pre-session snapshot while Auto-Morph is active.
   * Pause/disable the header session timer while Gateway Cues is enabled, and restore it when disabled.
7. **Spoken Gateway Prompts — Voice Bus, Auto-Ducking & Security:**
   * **Build-time TTS only:** Never call AssemblyAI from client-side code or embed an API key anywhere in the repo/PWA. Always strip `[pause Xs]` tags before synthesis and stitch exact silent gaps + `0.5 s` head/tail padding into strictly **mono** MP3s. Never use `window.speechSynthesis`.
   * **Zero Binaural Crosstalk Routing:**
     * Binaural bed: `ChannelMergerNode(2) -> bedDuckGain -> masterGain -> transportGain -> destination`
     * Pink noise bed: `noiseGain -> bedDuckGain`
     * Spoken voice: `AudioBufferSourceNode (mono) -> voiceWarmthFilter (lowpass ~5.5 kHz, Q 0.65) -> voiceGain -> masterGain` (bypasses both `ChannelMergerNode(2)` and `bedDuckGain`).
   * **Subtle Bed Auto-Ducking (`bedDuckGain`):** Ramp `1.0 -> 0.72` over `0.4 s` at speech onset, hold while speaking, and ease back to `1.0` over `0.8 s`.
   * **Clean Cancellation:** On Stop, Skip Phase, delivery mode change, or new audition, fade active voice sources out over `0.15 s`, stop, disconnect all nodes on `onended`, and release bed ducking smoothly.
8. **Backwards-Compatible `localStorage` Keys:**
   * Keep `jerrywave_custom_presets_v1` and `jerrywave_gateway_config_v1` unchanged (with schema validation and numeric clamping) so existing saved user presets, phase durations, `gatewayDeliveryMode`, and `gatewayVoiceVol` remain intact.

## Locked Visual Theme — Indigo / Orchid Swatch (`swatch-palette-anti`)

Do not alter or shift the color palette unless explicitly requested:

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `forest` (Deep Indigo) | `#17315E` | Active card fills, dark buttons, ambient glows |
| `mint` (Royal Violet-Indigo) | `#3C37BE` | Left Ear wave, active toggles, borders & rings |
| `aqua` (Orchid) | `#8656CD` | Primary CTA gradient start, live accents, badges |
| `sky` (Lavender-Rose) | `#C98DD8` | Right Ear wave, secondary labels & borders |
| `mist` (Pale Lilac-Blush) | `#E6C6E1` | Highlighted text, slider thumbs, CTA gradient end |
| `abyss` / `deepteal` / `panel` | `#080a17` / `#0f1328` / `#171b38` | Deep obsidian-indigo surfaces (`#000000` in Eyes-Closed OLED mode) |

### CSS Cascade Rule (CRITICAL)
Always keep `<style id="studio-custom">` (which defines `.glass-panel`) **above** `<style id="studio-tailwind">` in `<head>`. If `.glass-panel` appears after the compiled Tailwind utilities, its `background` and `border` rules will override utility accent classes like `bg-forest/65` and `border-aqua/55`.

## Verification Checklist Before Completing Edits

* Verify zero syntax errors in `<script>` and `sw.js`, zero console errors/warnings, and zero external network requests.
* Confirm all 5 Standard presets (`Delta`, `Theta`, `Alpha`, `Beta`, `Gamma`) and 4 Hemi-Sync presets (`Focus 10`, `12`, `15`, `21`) render and play cleanly.
* Confirm clicking **Gateway Cues** highlights the button border/background (proving CSS cascade order), pauses the header timer, and starts cleanly on Phase 1.
* Confirm all 3 Cue Delivery Modes (`Chimes Only`, `Chime + Voice`, `Voice Only`), Voice Level slider, Audition buttons, bed auto-ducking (`bedDuckGain`), and 0.15 s voice cancellation work cleanly.
* Confirm Eyes-Closed OLED mode enters immersive fullscreen (`navigationUI: 'hide'`), sets `#000000` blackout + `theme-color`, and exits cleanly on Hold 1 s / Double-Tap / Esc / Back.
* Confirm modals (`Save Preset` and `Guide`) trap `Tab` / `Shift+Tab`, close on `Esc`, and return focus to the trigger button.
* Recompile `#studio-tailwind` with Tailwind CSS v3 whenever adding new utility classes, and bump `sw.js` `CACHE_NAME` whenever static assets change.
