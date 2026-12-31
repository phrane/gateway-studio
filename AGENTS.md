# Gateway Studio — Workspace Rules & Architecture Guide

This workspace contains **Gateway Studio**, an offline-ready Web Audio binaural beat and Hemi-Sync meditation PWA designed for eyes-closed Gateway practice on mobile (Pixel 9 Android Chrome & iPhone Safari Home Screen PWA, over-ear/Bluetooth headphones such as JBL 770NC with NC off, as well as laptop studio IEMs) and desktop.

## Project Files

* `index.html` — Primary application (HTML, custom `#studio-custom` styles, Simple/Advanced view switcher, and Web Audio synthesis engine; links local `./assets/fonts.css` and `./assets/tailwind.css`).
* `assets/fonts.css` — Self-hosted Inter & JetBrains Mono WOFF2 `@font-face` rules (base64-inlined, offline-ready).
* `assets/tailwind.css` — Precompiled Tailwind CSS v3.4.19 utility stylesheet (offline-ready).
* `manifest.webmanifest` — Standalone PWA manifest (`#090d08` theme/background, `any` + `maskable` icons).
* `sw.js` — Offline-first Service Worker (`gateway-studio-v6`) precaching the app shell, external CSS (`assets/fonts.css`, `assets/tailwind.css`), icons, manifest, and all 14 spoken voice cues for 100% Airplane Mode playback.
* `icons/` — Custom palette SVG favicon, 192/512/maskable PNG app icons, and 180×180 `apple-touch-icon.png`.
* `audio/female/01_ecb.mp3` – `07_return_c1.mp3` — Pre-rendered 64 kbps mono spoken cues (Female · Hope, `aai-hope`, `0.86×` tempo, `1.3×` breathing pauses).
* `audio/male/01_ecb.mp3` – `07_return_c1.mp3` — Pre-rendered 64 kbps mono spoken cues (Male · Montgomery, `aai-montgomery`, `0.86×` tempo, `1.3×` breathing pauses).
* `scripts/generate_voice_cues.mjs` — Build-time local TTS generator script (reads `ASSEMBLYAI_API_KEY` from environment only; never shipped to browser).
* `docs/gateway-cues-guide.md` — Standalone user documentation mirroring the in-app Quick-Start Guide modal.
* `docs/gateway-voice-scripts.md` — Original, copyright-safe spoken scripts (Short Anchor and Extended Guided variants) across all seven Gateway phases.
* `AGENTS.md` — Always-active workspace rules and architecture guide.

## Agent Reading & Token Discipline (CRITICAL)

- **Never read `assets/fonts.css` or `assets/tailwind.css`** unless explicitly asked to edit fonts or recompile Tailwind. They contain large base64 WOFF2 `@font-face` blocks and minified Tailwind CSS. In `index.html`, prefer targeted search/grep and narrow line-range reads over full-file reads.
- **Strict directory boundaries:** Do not list, scan, or read `audio/`, `icons/`, `docs/`, or `scripts/` unless explicitly requested in the prompt.
- **Scoped verification:** Only run items from the Verification Checklist that relate to the subsystem modified in the current task. Do not re-verify untouched audio/MP3 assets or recompile Tailwind unless new utility classes were added.

## Non-Negotiable Architecture Rules

1. **Offline PWA & Self-Contained Compatibility:**
   * Deployed as an offline-capable **PWA** on GitHub Pages (`main` branch, root `/` with `.nojekyll`). Every new static asset (including `/audio/female/*.mp3` and `/audio/male/*.mp3`) MUST be listed in `sw.js` `PRECACHE_URLS` with a bumped `CACHE_NAME`.
   * Never introduce runtime CDN dependencies (no Tailwind Play CDN, no external Google Fonts links).
2. **Strict Stereo Isolation (`ChannelMergerNode`):**
   * Always route left and right binaural oscillators strictly through `audioCtx.createChannelMerger(2)` (`leftGain -> ch 0`, `rightGain -> ch 1`). Never replace this with `StereoPannerNode` or introduce L/R crosstalk.
3. **Click-Free Synthesis & Headphone Gain Staging:**
   * Always recreate oscillators cleanly on Start, initialize `AudioContext` with `{ latencyHint: 'playback' }` (preventing mobile/Bluetooth underrun crackling), use a `1.2 s` fade-in and `0.8 s`–`5.0 s` fade-out on `transportGain`, and use `setTargetAtTime()` for smooth live parameter adjustments.
   * Keep the quadratic master volume curve (`masterVol * masterVol * 0.85`) for fine low-level control across over-ear Bluetooth headphones and high-sensitivity IEMs.
   * Route live Gateway chimes and voice prompts through `masterGain` while playing (and match the quadratic master curve during standby auditions), disconnecting all transient nodes on `onended`.
4. **Seamless Pink Noise & Warmth Filter:**
   * Keep the Paul Kellet pink noise generator's `1024`-sample IIR warm-up and `2048`-sample equal-power overlap-add loop crossfade.
   * Keep the logarithmic low-pass **Noise Warmth** cutoff (`250 Hz` – `6000 Hz`, defaulting at `0.46` / `~1.1 kHz` for natural over-ear/BT warmth) and `~0.09 Hz` Ocean Surf Swell LFO.
5. **Drift-Free Clocks, Smooth Auto-Morph Ascent & Mobile Background Playback:**
   * Measure all elapsed durations (Gateway phases, header session timer, Entrainment Ramp) from `audioCtx.currentTime` via `getClockSec()`.
   * Pre-schedule upcoming Gateway phase chimes, spoken cues (staggering uncached MP3 decodes sequentially to prevent mobile CPU/RAM bursts), bed auto-ducking envelopes, smooth cosine ease-in-out logarithmic Auto-Morph pitch curves (`setValueCurveAtTime`: **12 s** calming settle into Focus 10, **25 s** smooth "elevator ascent" into Focus 12 and Return to C1), and the final `5 s` fade-out directly onto `audioCtx.currentTime` so Android Doze / screen-off throttling cannot drop transitions.
   * Keep Prep (`ECB`–`Affirmation`) tuned to the calm Theta-leaning blend (`2.5 / 5.0 / 6.0 Hz`).
   * Keep the pure stereo Web Audio destination path intact alongside the 10-second sub-audible (`-130 dBFS`) looping `<audio>` keepalive + deduplicated/deferred `MediaSession` metadata/actions, iOS `navigator.audioSession.type = 'playback'`, Screen Wake Lock, and pure-black `#000000` Immersive Fullscreen Eyes-Closed OLED mode (`requestFullscreen({ navigationUI: 'hide' })` + dynamic `theme-color`).
6. **Gateway Phase Markers, Simple/Advanced View & Non-Destructive Auto-Morph:**
   * Default to the streamlined **Simple View** (`body.view-simple`, persisted in `jerrywave_ui_view_v1`) with **Gateway Cues enabled ON by default**, showing Standard Brainwaves, Hemi-Sync presets, a compact **Gateway Guided Session** strip, Session Timer, and bottom transport bar; unlock full studio controls (canvas visualizer, 3-layer matrix, Pink Noise/Ramp, 7-phase editor, Save Preset, Test L/R) in **Advanced View** without interrupting audio. Pause `requestAnimationFrame` visualizer and skip rebuilding hidden Advanced DOM in Simple View / Eyes-Closed mode to prevent mobile jank and save battery.
   * Track the active phase by `gatewayActivePhaseId` (never array index), updating countdowns in-place via `updateGatewayProgressUI`.
   * Auto-Morph must only glide `carrier` and `beat` frequencies — never un-mute muted layers or overwrite user `gain`, `noiseVol`, or `noiseWarmth`.
   * Snapshot pre-session frequencies before Auto-Morph and restore them on stop or when Auto-Morph is toggled off; keep `hasModifiedSettings()` comparing against the pre-session snapshot while Auto-Morph is active.
   * Pause/disable the header session timer while Gateway Cues is enabled, and restore it when disabled.
7. **Spoken Gateway Prompts — Dual-Voice Bus, Auto-Ducking & Security:**
   * **Build-time TTS only:** Never call AssemblyAI from client-side code or embed an API key anywhere in the repo/PWA. Always strip `[pause Xs]` tags before synthesis, stretch spoken segments at `atempo=0.86`, and stitch `1.3×` scaled silent pauses + `0.5 s` head/tail padding into strictly **mono** MP3s. Never use `window.speechSynthesis`.
   * **Defaults:** Gateway Cues **ON**, `Voice Only` cue delivery mode, `40%` (`0.40`) voice level, and `Male · Montgomery` (`aai-montgomery`) voice, with 1-tap switching to `Female · Hope` (`aai-hope`), `Chime + Voice`, and `Chimes Only`.
   * **Zero Binaural Crosstalk Routing:**
     * Binaural bed: `ChannelMergerNode(2) -> bedDuckGain -> masterGain -> transportGain -> destination`
     * Pink noise bed: `noiseGain -> bedDuckGain`
     * Spoken voice: `AudioBufferSourceNode (mono) -> voiceGain -> shared sessionVoiceFilter (lowpass 7.5 kHz, Q 0.65) -> masterGain` (bypasses both `ChannelMergerNode(2)` and `bedDuckGain`).
   * **Subtle Bed Auto-Ducking (`bedDuckGain`):** Ramp `1.0 -> 0.72` over `0.4 s` at speech onset, hold while speaking, and ease back to `1.0` over `0.8 s`.
   * **Clean Cancellation:** On Stop, Skip Phase, delivery mode/voice change, or new audition, fade active voice sources out over `0.15 s`, stop, disconnect all nodes on `onended`, and release bed ducking smoothly.
8. **Backwards-Compatible `localStorage` Keys:**
   * Keep `jerrywave_custom_presets_v1`, `jerrywave_gateway_config_v1` (`configVersion: 3`), `jerrywave_ui_view_v1`, and `jerrywave_ui_theme_v1` (`'forest'` default | `'indigo'` alternate) unchanged (with schema validation and numeric clamping) so existing saved user presets, theme preference, and phase durations remain intact.

## Locked Visual Themes — Forest / Sage (Default) & Indigo / Orchid (Alternate)

Advanced View includes a live **Forest | Indigo** palette switch (`html[data-theme="indigo"]`, CSS custom properties consumed by `assets/tailwind.css`, `#studio-custom`, and the visualizer canvas). Do not alter either palette unless explicitly requested:

| Token | Forest / Sage (Default) | Indigo / Orchid (Alternate) | Usage |
| :--- | :--- | :--- | :--- |
| `forest` | `#1F2310` | `#17315E` | Active card fills, dark buttons, ambient glows |
| `mint` | `#51773C` | `#3C37BE` | Left Ear wave, active toggles, borders & rings |
| `aqua` | `#4C944C` | `#8656CD` | Primary CTA gradient start, live accents, badges |
| `sky` | `#74AF8B` | `#C98DD8` | Right Ear wave, secondary labels & borders |
| `mist` | `#A8C2BC` | `#E6C6E1` | Highlighted text, slider thumbs, CTA gradient end |
| `abyss` / `deepteal` / `panel` | `#090d08` / `#11170e` / `#192216` | `#080a17` / `#0f1328` / `#171b38` | Deep obsidian surfaces (`#000000` in Eyes-Closed OLED mode) |

### CSS Cascade Rule (CRITICAL)
Always keep `<style id="studio-custom">` (which defines `.glass-panel` and Simple/Advanced visibility rules) **above** `<link rel="stylesheet" href="./assets/tailwind.css">` in `<head>`. If `.glass-panel` appears after the compiled Tailwind utilities, its `background` and `border` rules will override utility accent classes like `bg-forest/65` and `border-aqua/55`.

## Verification Checklist Before Completing Edits

* Verify zero syntax errors in `<script>` and `sw.js`, zero console errors/warnings, and zero external network requests.
* Confirm **Simple View** loads by default on fresh load and switching **Simple ↔ Advanced** mid-session keeps audio and Gateway state 100% synced.
* Confirm all 5 Standard presets (`Delta`, `Theta`, `Alpha`, `Beta`, `Gamma`) and 4 Hemi-Sync presets (`Focus 10`, `12`, `15`, `21`) render and play cleanly.
* Confirm all 14 spoken MP3s (7 female + 7 male) decode strictly mono, play 100% offline from `sw.js` cache, route through the `7.5 kHz` filter bypassing `ChannelMergerNode(2)`, and duck the bed to `0.72`.
* Confirm Calm Prep (`2.5 / 5.0 / 6.0 Hz`), 12 s Focus 10 settle, and 25 s cosine ease-in-out Focus 12 & Return C1 climbs schedule cleanly without `NotSupportedError` even on rapid mid-glide skips.
* Confirm Eyes-Closed OLED mode enters immersive fullscreen (`navigationUI: 'hide'`), sets `#000000` blackout + `theme-color`, and exits cleanly on Hold 1 s / Double-Tap / Esc / Back.
* Recompile `assets/tailwind.css` with Tailwind CSS v3 whenever adding new utility classes, and bump `sw.js` `CACHE_NAME` whenever static assets change.
