"""
Altraware Video Studio — Pro Gated-RMS Audio Mixer (mix.py)
Supports 3 studio modes:
  1. Voice + SFX ONLY (--no-music): clean export so you can add any YouTube Audio Library / TikTok track later.
  2. Voice + Real Royalty-Free Music Track (--music studio/music/track.mp3 --drop-at 7.95):
     loops/trims the real track, locks it to exact -6.0 dB gated RMS under narration,
     and cuts the music dead-silent at --drop-at (seconds) right before your twist!
  3. Voice + Legacy Synthesized Stems (python mix.py voice.mp3 music.wav sfx.wav).

Usage:
  python mix.py voice.mp3 --sfx sfx.wav --no-music --out mix_raw.wav
  python mix.py voice.mp3 --sfx sfx.wav --music ../../../studio/music/en_engineering_curious.mp3 --drop-at 7.95 --out mix_raw.wav
  python mix.py voice.mp3 music.wav sfx.wav --out mix_raw.wav
"""

import argparse
import math
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000


def load_mono_48k(path: Path) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(path), "-ar", str(SR), "-ac", "1", "-c:a", "pcm_f32le", str(tmp_path)],
            check=True,
        )
        data, _ = sf.read(str(tmp_path), dtype="float32")
        return np.asarray(data, dtype=np.float32)
    finally:
        tmp_path.unlink(missing_ok=True)


def gated_rms(sig: np.ndarray, frame_ms: int = 50, gate_db: float = -35.0) -> float:
    frame_len = int(SR * frame_ms / 1000)
    n_frames = len(sig) // frame_len
    if n_frames == 0:
        return float(np.sqrt(np.mean(sig ** 2)) + 1e-12)
    blocks = sig[: n_frames * frame_len].reshape(n_frames, frame_len)
    rms_blocks = np.sqrt(np.mean(blocks ** 2, axis=1) + 1e-12)
    peak_rms = float(np.max(rms_blocks))
    thresh = peak_rms * (10.0 ** (gate_db / 20.0))
    active = rms_blocks[rms_blocks >= thresh]
    if len(active) == 0:
        active = rms_blocks
    return float(np.sqrt(np.mean(active ** 2)))


def fit_length(sig: np.ndarray, length: int, loop: bool = False) -> np.ndarray:
    if len(sig) == 0:
        return np.zeros(length, dtype=np.float32)
    if len(sig) >= length:
        return sig[:length].copy()
    if loop:
        reps = math.ceil(length / len(sig))
        return np.tile(sig, reps)[:length].astype(np.float32)
    out = np.zeros(length, dtype=np.float32)
    out[: len(sig)] = sig
    return out


def db(ratio: float) -> float:
    return 20.0 * math.log10(max(ratio, 1e-12))


def main():
    p = argparse.ArgumentParser(description="Altraware Gated-RMS Audio Mixer (-6 dB music/SFX lock)")
    p.add_argument("voice", help="Voiceover audio (.mp3 or .wav)")
    p.add_argument("pos_music", nargs="?", help="Optional positional music path (legacy compatibility)")
    p.add_argument("pos_sfx", nargs="?", help="Optional positional sfx path (legacy compatibility)")
    p.add_argument("--music", help="Path to real royalty-free music track (.mp3/.wav)")
    p.add_argument("--sfx", help="Path to SFX stem (.wav/.mp3)")
    p.add_argument("--no-music", action="store_true", help="Export clean Voice + SFX ONLY (zero music bed)")
    p.add_argument("--music-db", type=float, default=-6.0, help="Target music level vs voice gated RMS (default -6.0 dB; use -10 for subtler bed)")
    p.add_argument("--music-offset", type=float, default=0.0, help="Start offset inside music track in seconds")
    p.add_argument("--drop-at", type=float, default=None, help="Timestamp (sec) to hard-fade music to dead silence before twist")
    p.add_argument("--out", default="mix_raw.wav", help="Output mixed WAV")
    args = p.parse_args()

    voice = load_mono_48k(Path(args.voice))
    n = len(voice)
    v_rms = gated_rms(voice)
    v_peak = float(np.max(np.abs(voice)) + 1e-12)

    music_path = None if args.no_music else (args.music or args.pos_music)
    sfx_path = args.sfx or args.pos_sfx

    # 1. Music bed (optional)
    music_scaled = np.zeros(n, dtype=np.float32)
    m_gain = 0.0
    if music_path and Path(music_path).exists():
        raw_m = load_mono_48k(Path(music_path))
        if args.music_offset > 0:
            skip = int(args.music_offset * SR)
            if skip < len(raw_m):
                raw_m = raw_m[skip:]
        music = fit_length(raw_m, n, loop=True)
        # Measure active RMS BEFORE drop-at silence cut so level stays consistent
        measure_end = int(args.drop_at * SR) if args.drop_at and args.drop_at > 1.0 else n
        m_rms = gated_rms(music[: max(1, min(n, measure_end))])
        target_ratio = 10.0 ** (args.music_db / 20.0)
        if m_rms > 1e-7:
            m_gain = (target_ratio * v_rms) / m_rms
            music_scaled = music * m_gain
        # Apply clean 120ms fade-in and hard twist silence drop if requested
        fi = min(int(0.12 * SR), n)
        if fi > 1:
            music_scaled[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
        if args.drop_at is not None:
            drop_i = int(args.drop_at * SR)
            fade_len = int(0.14 * SR)
            f0 = max(0, drop_i - fade_len)
            f1 = min(n, drop_i)
            if f1 > f0:
                music_scaled[f0:f1] *= np.linspace(1.0, 0.0, f1 - f0, dtype=np.float32)
            if f1 < n:
                music_scaled[f1:] = 0.0

    # 2. SFX stem (optional, capped <= 50% RMS & 0.7x peak)
    sfx_scaled = np.zeros(n, dtype=np.float32)
    s_gain = 0.0
    if sfx_path and Path(sfx_path).exists():
        sfx = fit_length(load_mono_48k(Path(sfx_path)), n, loop=False)
        s_rms = gated_rms(sfx)
        s_peak = float(np.max(np.abs(sfx)) + 1e-12)
        if s_rms > 1e-7:
            g_rms = (0.5 * v_rms) / s_rms
            g_peak = (0.7 * v_peak) / s_peak
            s_gain = min(g_rms, g_peak)
            sfx_scaled = sfx * s_gain

    mix = voice + music_scaled + sfx_scaled
    peak = float(np.max(np.abs(mix)))
    if peak > 0.98:
        mix = mix * (0.98 / peak)

    out_path = Path(args.out)
    sf.write(str(out_path), mix, SR, subtype="PCM_24")

    print(f"[mix] voice_rms={db(v_rms):.1f} dBFS | voice_peak={db(v_peak):.1f} dBFS")
    if m_gain > 0:
        measure_end = int(args.drop_at * SR) if args.drop_at and args.drop_at > 1.0 else n
        final_m_db = db(gated_rms(music_scaled[: max(1, min(n, measure_end))]) / v_rms)
        print(f"[mix] music={Path(music_path).name} | music_vs_voice={final_m_db:.1f} dB (target {args.music_db:.1f} dB) | drop_at={args.drop_at}")
    else:
        print("[mix] music=NONE (clean Voice + SFX export)")
    if s_gain > 0:
        final_s_db = db(gated_rms(sfx_scaled) / v_rms)
        print(f"[mix] sfx_vs_voice={final_s_db:.1f} dB | sfx_peak/voice_peak={float(np.max(np.abs(sfx_scaled)))/v_peak:.2f} (max 0.70)")
    print(f"[mix] wrote {out_path} ({n / SR:.2f}s)")


if __name__ == "__main__":
    main()
