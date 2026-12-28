# Gateway Cues — Quick User Guide

**Gateway Cues** (the **Gateway Phase Markers** panel) turns JerryWave Studio into a non-verbal, eyes-closed timeline for self-guided Gateway meditations. Instead of spoken narration, distinct soft audio chimes let you know when to move from one phase to the next—and optionally morph the underlying Hemi-Sync layers to match each Focus level automatically.

---

## Quick Start

1. **Enable Gateway Cues:** Click **Gateway Cues** in the top header bar. The panel expands and automatically switches the studio to **Hemi-Sync Studio** if you were in Standard mode.
2. **Set Your Chime Level:** Put on your headphones and tap the **Audition Marker Patterns** (`1× Prep`, `2× F10`, `3× F12`, `↑ C1`). Adjust **Cue Chime Level** until the chimes sit gently above your Pink Noise bed without startling you.
3. **Customize Your Timeline (Optional):** Toggle any phase on/off or use the `− / +` buttons to adjust durations. Your layout saves automatically for future sessions.
4. **Leave the Header Timer on `Continuous`:** Gateway Cues manages the full session length and automatically triggers a gentle **5-second fade-out** after your final enabled phase finishes.
5. **Press `Start Session`:** The audio fades in smoothly, plays the opening cue after ~1.3 seconds, and guides you through the sequence hands-free.

---

## Audio Marker & Auto-Morph Reference

Each phase uses a recognizable chime pattern so you always know where you are in the sequence without opening your eyes:

| # | Phase | Default | Audio Marker | Pattern Meaning | Auto-Morph Hemi-Sync Shift |
| :- | :--- | :-: | :--- | :--- | :--- |
| **1** | **Energy Conversion Box** | 2m | `1× Chime` | Single warm tone | **Prep:** Grounded Alpha/Theta blend |
| **2** | **Resonant Tuning** | 3m | `1× Chime` | Single warm tone | **Prep:** Holds Prep layers |
| **3** | **Energy Balloon (REBAL)** | 2m | `1× Chime` | Single warm tone | **Prep:** Holds Prep layers |
| **4** | **Affirmation** | 1m | `1× Chime` | Single warm tone | **Prep:** Holds Prep layers |
| **5** | **Focus 10** | 10m | `2× Chime` | Two rising tones | **Focus 10:** `100 [1.5]`, `200 [4.0]`, `300 [4.0]` |
| **6** | **Focus 12** | 12m | `3× Chime` | Three rising tones | **Focus 12:** `200 [4.0]`, `400 [10.0]`, `500 [10.1]` |
| **7** | **Return to C1** | 2m | `↑ C1 Tone` | Four-note ascending lift | **C1 Waking:** Beta-leaning lift (`12–15 Hz` beats) |

*Default total duration: **32 minutes** (all 7 phases enabled).*

---

## Key Controls Explained

* **Auto-Morph Layers (On by default):**
  When enabled, the engine smoothly glides the 3 Hemi-Sync carrier and beat layers over roughly 4 seconds whenever you enter **Prep**, **Focus 10**, **Focus 12**, or **Return to C1**—while keeping your customized **Layer Gains**, **Pink Noise Level**, and **Noise Warmth** intact.
  * *Note:* While Auto-Morph is active during a session, it takes over beat transitions from the manual **Entrainment Ramp**. Turn **Auto-Morph Layers** off if you want the cues to play as pure time markers over a fixed custom preset.
* **Cue Delivery Mode (v2.0):**
  * **Chimes Only (Default):** Pure non-verbal melodic chimes for silent self-guided sessions.
  * **Chime + Voice:** Plays the phase's melodic chime, then begins the calm Extended Guided spoken prompt 1.0 second later.
  * **Voice Only:** Plays the pre-rendered spoken prompt directly on each phase boundary with zero chimes.
* **Voice Level & Bed Auto-Ducking:**
  * Spoken cues play as strictly **mono** audio routed through a warm `5.5 kHz` IEM sibilance filter directly into the master volume bus—bypassing the stereo binaural merger so L/R entrainment isolation is never disturbed.
  * While the voice speaks, the binaural + pink noise bed softly dips (`1.0 → 0.72` over `0.4 s`) and rises back smoothly (`0.8 s`) afterward.
* **Cue Tone Timbre:**
  * **Warm Bell Chime:** Clean, low-pass filtered chime with a gentle decay (best default for most IEMs).
  * **Harmonic Singing Bowl:** Longer, meditative swell with a soft fifth overtone.
  * **Soft Rounded Beep Pulse:** Minimal, short pulse with smoothed edges (closest to a classic subtle marker beep without harsh clicks).
* **Customizing & Skipping Phases:**
  * Flip any phase's **toggle switch** off to skip it (for example, turn off **Focus 12** for a dedicated Focus 10 practice).
  * Use `− / +` to change durations (`0.5m` increments up to 2 minutes, `1m` increments up to 60 minutes).
  * Click **Next Phase →** mid-session if you finish a prep step early and want to advance immediately (any active spoken cue fades out cleanly in `0.15 s`).
  * Click **Reset Phases** anytime to restore the original 7-phase defaults.

---

## Practical Tips for Smooth Sessions

* **Dial in your Pink Noise & Layer Gains first:** Auto-Morph updates the *carrier and beat frequencies*, not your volume balance. If you used **Tame Low Layer (-20%)** or warmed up the Pink Noise filter for your IEMs, those comfort settings remain locked in across every phase.
* **Click any `♪` badge on a card** to preview that phase's active cue mode (chime, chime + spoken prompt, or voice only) before closing your eyes. Clicking another card immediately fades out the previous preview cleanly.