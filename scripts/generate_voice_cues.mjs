#!/usr/bin/env node
/**
 * Build-time Spoken Gateway Prompt Generator (AssemblyAI-TTS-1.1)
 *
 * Reads Extended Guided scripts from docs/gateway-voice-scripts.md, strips [pause Xs]
 * markers so they are NEVER spoken aloud, synthesizes each spoken segment as 24 kHz
 * 16-bit mono WAV via AssemblyAI TTS, applies gentle meditative tempo stretching
 * (atempo=0.86) only to spoken segments, stitches scaled breathing pauses (1.30x:
 * 1s -> 1.3s, 1.5s -> 2.0s, 2s -> 2.6s) + 0.5s lead/trail padding, normalizes loudness
 * gently (-18 LUFS), and encodes strictly MONO 64 kbps MP3s for both voices into:
 *   - audio/female/01_ecb.mp3 .. 07_return_c1.mp3  (aai-hope)
 *   - audio/male/01_ecb.mp3   .. 07_return_c1.mp3  (aai-montgomery)
 *
 * Security: API key is read strictly from environment variables (never hardcoded or
 * bundled into client code).
 *
 * Usage:
 *   ASSEMBLYAI_API_KEY=... node scripts/generate_voice_cues.mjs
 * Optional env overrides:
 *   AAI_VOICES=female,male        (subset to render)
 *   AAI_TTS_HOST=tts.eu.assemblyai.com
 *   AAI_TEMPO=0.86
 *   AAI_PAUSE_SCALE=1.30
 *   AAI_SCRIPT_VARIANT="Extended Guided"
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const API_KEY = process.env.ASSEMBLYAI_API_KEY || '';
const TTS_HOST = process.env.AAI_TTS_HOST || 'tts.eu.assemblyai.com';
const MODEL_ID = process.env.AAI_MODEL_ID || 'assemblyai-tts-1-1';
const TEMPO = Number(process.env.AAI_TEMPO || '0.86');
const PAUSE_SCALE = Number(process.env.AAI_PAUSE_SCALE || '1.30');
const VARIANT = process.env.AAI_SCRIPT_VARIANT || 'Extended Guided';
const PAD_SEC = 0.5;
const SAMPLE_RATE = 24000;

const VOICE_PROFILES = {
  female: { key: 'female', label: 'Female · Hope', voiceId: 'aai-hope', subdir: 'female' },
  male:   { key: 'male',   label: 'Male · Montgomery', voiceId: 'aai-montgomery', subdir: 'male' },
};

const REQUESTED_VOICES = (process.env.AAI_VOICES || 'female,male')
  .split(',')
  .map((v) => v.trim().toLowerCase())
  .filter(Boolean);

const SCRIPTS_MD = path.join(REPO_ROOT, 'docs', 'gateway-voice-scripts.md');
const AUDIO_ROOT = path.join(REPO_ROOT, 'audio');

if (!API_KEY) {
  console.error('Error: Set ASSEMBLYAI_API_KEY in your environment before running this script.');
  process.exit(1);
}

/**
 * Parses docs/gateway-voice-scripts.md and extracts the requested script variant
 * for every phase heading matching: ### N. Phase Name (`0N_slug.mp3`)
 */
function parseVoiceScripts(mdText, variantLabel) {
  const sections = mdText.split(/^###\s+/m).slice(1);
  const phases = [];
  const variantRe = new RegExp(
    `\\*\\s*\\*\\*${variantLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:\\*\\*\\s*\\n\\s*>\\s*\\*?"([^"]+)"\\*?`,
    'i'
  );

  for (const sec of sections) {
    const headerLine = sec.split('\n')[0] || '';
    const fileMatch = headerLine.match(/`([^`]+\.mp3)`/);
    if (!fileMatch) continue;
    const filename = fileMatch[1].trim();
    const title = headerLine.replace(/\(`[^`]+`\)/, '').trim();
    const scriptMatch = sec.match(variantRe);
    if (!scriptMatch) {
      throw new Error(`Could not find "${variantLabel}" script for ${filename}`);
    }
    const rawScript = scriptMatch[1].trim();
    phases.push({ filename, title, rawScript });
  }

  if (phases.length !== 7) {
    throw new Error(`Expected 7 Gateway phases in ${SCRIPTS_MD}, found ${phases.length}`);
  }
  return phases;
}

/**
 * Splits a script string into alternating spoken text segments and exact numeric
 * pause durations (seconds). Guarantees [pause ...] tags are completely stripped.
 */
function tokenizeScript(rawScript) {
  const tokens = [];
  const pauseRe = /\[pause\s+([0-9]+(?:\.[0-9]+)?)\s*s?\]/gi;
  let lastIndex = 0;
  let match;

  while ((match = pauseRe.exec(rawScript)) !== null) {
    const textBefore = rawScript.slice(lastIndex, match.index).replace(/\s+/g, ' ').trim();
    if (textBefore) {
      tokens.push({ type: 'text', text: textBefore });
    }
    const sec = parseFloat(match[1]);
    if (Number.isFinite(sec) && sec > 0) {
      tokens.push({ type: 'pause', seconds: sec });
    }
    lastIndex = pauseRe.lastIndex;
  }

  const tail = rawScript.slice(lastIndex).replace(/\s+/g, ' ').trim();
  if (tail) {
    tokens.push({ type: 'text', text: tail });
  }

  // Defensive check: verify no bracketed pause markers remain in any spoken token
  for (const tok of tokens) {
    if (tok.type === 'text' && /\[pause/i.test(tok.text)) {
      throw new Error(`Unstripped pause marker found in token: ${tok.text}`);
    }
  }
  return tokens;
}

async function synthesizeSegmentWav(text, voiceId, outPath) {
  const url = `https://${TTS_HOST}/v1/speech`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      voice_id: voiceId,
      model_id: MODEL_ID,
      language: 'english',
      sample_rate: SAMPLE_RATE,
      container: 'wav',
      stream: false,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`AssemblyAI TTS failed (${res.status}) for voice=${voiceId} "${text.slice(0, 40)}...": ${errText}`);
  }

  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF') {
    throw new Error(`Unexpected non-WAV response (${buf.length} bytes) for "${text.slice(0, 40)}..."`);
  }
  fs.writeFileSync(outPath, buf);
  return {
    bytes: buf.length,
    billedChars: Number(res.headers.get('x-tts-billed-characters') || text.length),
    durationMs: Number(res.headers.get('x-tts-audio-duration-ms') || 0),
  };
}

function getWavDurationSec(wavPath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', wavPath],
    { encoding: 'utf8' }
  ).trim();
  return parseFloat(out) || 0;
}

function processSpokenSegment(rawWav, procWav) {
  const rawDur = getWavDurationSec(rawWav);
  const filters = ['aformat=sample_fmts=s16:sample_rates=24000:channel_layouts=mono'];
  if (Number.isFinite(TEMPO) && Math.abs(TEMPO - 1.0) > 0.001) {
    filters.push(`atempo=${TEMPO.toFixed(3)}`);
  }
  // Gentle 12ms micro-fades at segment edges prevent any click at stitch points
  const stretchedDur = rawDur / (Number.isFinite(TEMPO) ? TEMPO : 1.0);
  const fadeOutStart = Math.max(0, stretchedDur - 0.015);
  filters.push('afade=t=in:st=0:d=0.012');
  if (fadeOutStart > 0.02) {
    filters.push(`afade=t=out:st=${fadeOutStart.toFixed(4)}:d=0.012`);
  }

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', rawWav,
    '-af', filters.join(','),
    '-ac', '1', '-ar', String(SAMPLE_RATE), '-c:a', 'pcm_s16le',
    procWav,
  ]);
}

function makeSilenceWav(durationSec, outPath) {
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'lavfi',
    '-i', `anullsrc=r=${SAMPLE_RATE}:cl=mono`,
    '-t', durationSec.toFixed(3),
    '-ac', '1', '-ar', String(SAMPLE_RATE), '-c:a', 'pcm_s16le',
    outPath,
  ]);
}

function concatAndEncodeMp3(partFiles, finalMp3) {
  const listFile = `${finalMp3}.concat.txt`;
  const lines = partFiles.map((f) => `file '${f.replace(/'/g, "'\\''")}'`);
  fs.writeFileSync(listFile, lines.join('\n') + '\n');

  const stitchedWav = `${finalMp3}.stitched.wav`;
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'concat', '-safe', '0',
    '-i', listFile,
    '-ac', '1', '-ar', String(SAMPLE_RATE), '-c:a', 'pcm_s16le',
    stitchedWav,
  ]);

  // Gentle loudness leveling (-18 LUFS, -2 dBTP) for consistent comfort across all clips,
  // then encode strictly MONO 44.1 kHz 64 kbps MP3 (universal iOS Safari & Android Chrome decode)
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', stitchedWav,
    '-af', 'loudnorm=I=-18:TP=-2:LRA=9',
    '-ac', '1',
    '-ar', '44100',
    '-c:a', 'libmp3lame',
    '-b:a', '64k',
    finalMp3,
  ]);

  fs.unlinkSync(listFile);
  fs.unlinkSync(stitchedWav);
}

async function main() {
  const mdText = fs.readFileSync(SCRIPTS_MD, 'utf8');
  const phases = parseVoiceScripts(mdText, VARIANT);
  const profiles = REQUESTED_VOICES.map((key) => {
    const p = VOICE_PROFILES[key];
    if (!p) throw new Error(`Unknown voice key "${key}". Use one of: ${Object.keys(VOICE_PROFILES).join(', ')}`);
    return p;
  });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gateway-tts-'));
  console.log(`Generating ${phases.length} spoken Gateway cues (${VARIANT}) × ${profiles.length} voice(s) via ${TTS_HOST}`);
  console.log(`Model: ${MODEL_ID} | Tempo: ${TEMPO}x | Pause Scale: ${PAUSE_SCALE}x | Lead/Trail Pad: ${PAD_SEC}s\n`);

  let grandTotalChars = 0;
  let grandTotalBytes = 0;

  try {
    const padWav = path.join(tmpDir, 'pad.wav');
    makeSilenceWav(PAD_SEC, padWav);
    const silenceCache = new Map();
    const getSilence = (rawSec) => {
      const scaledSec = Math.max(0.2, Math.round(rawSec * PAUSE_SCALE * 10) / 10);
      const key = scaledSec.toFixed(3);
      if (!silenceCache.has(key)) {
        const p = path.join(tmpDir, `sil_${key}.wav`);
        makeSilenceWav(scaledSec, p);
        silenceCache.set(key, p);
      }
      return silenceCache.get(key);
    };

    for (const profile of profiles) {
      const outDir = path.join(AUDIO_ROOT, profile.subdir);
      fs.mkdirSync(outDir, { recursive: true });
      console.log(`--- ${profile.label} (${profile.voiceId}) -> audio/${profile.subdir}/ ---`);

      let voiceChars = 0;
      let voiceBytes = 0;

      for (const phase of phases) {
        const tokens = tokenizeScript(phase.rawScript);
        const parts = [padWav];
        let segIdx = 0;

        for (const tok of tokens) {
          if (tok.type === 'pause') {
            parts.push(getSilence(tok.seconds));
          } else {
            segIdx += 1;
            const rawWav = path.join(tmpDir, `${profile.key}_${phase.filename}_seg${segIdx}_raw.wav`);
            const procWav = path.join(tmpDir, `${profile.key}_${phase.filename}_seg${segIdx}_proc.wav`);
            const info = await synthesizeSegmentWav(tok.text, profile.voiceId, rawWav);
            voiceChars += info.billedChars;
            processSpokenSegment(rawWav, procWav);
            parts.push(procWav);
          }
        }
        parts.push(padWav);

        const finalMp3 = path.join(outDir, phase.filename);
        concatAndEncodeMp3(parts, finalMp3);

        const stat = fs.statSync(finalMp3);
        voiceBytes += stat.size;
        const dur = getWavDurationSec(finalMp3);
        console.log(`  OK  ${profile.subdir}/${phase.filename.padEnd(16)} ${dur.toFixed(2).padStart(5)}s  ${(stat.size / 1024).toFixed(1).padStart(6)} KB  (${segIdx} segments)`);
      }

      grandTotalChars += voiceChars;
      grandTotalBytes += voiceBytes;
      console.log(`  Subtotal (${profile.voiceId}): ${(voiceBytes / 1024).toFixed(1)} KB (${voiceChars} chars billed)\n`);
    }

    console.log(`Done! Grand total: ${(grandTotalBytes / 1024).toFixed(1)} KB across ${phases.length * profiles.length} mono MP3s (${grandTotalChars} characters billed).`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
