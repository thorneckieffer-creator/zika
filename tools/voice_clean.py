#!/usr/bin/env python3
"""The sound of Kate's recordings: noise off, edges, loudness (docs/voice.md, "A clean sound"). Used by the word pack
(voice_kate.py) and by the sentence packs (voice_say.py).

The order matters: clean the whole recording first (the filter learns the noise from the pauses), then cut, then fade,
then level. Made louder first, the noise comes up with the voice.

DeepFilterNet's own program does the cleaning (`deep-filter` 0.5.6, MIT or Apache 2.0, from
github.com/Rikorose/DeepFilterNet/releases), kept outside the repository in ~/.cache/zika-voice/deepfilter/. -D keeps the
timing; -a 12 takes off at most 12 dB, so that she does not sound processed. It takes 48 kHz only."""
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

SR, HOP = 24000, 240                                   # our clips; a frame is 10 ms
FILTER = Path.home() / '.cache/zika-voice/deepfilter/deep-filter'
LIMIT_DB = 12


def read_wav(p):
    with wave.open(str(p), 'rb') as w:
        assert w.getnchannels() == 1 and w.getsampwidth() == 2, p
        return np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float32) / 32768


def write_wav(p, x, sr=SR):
    with wave.open(str(p), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())


def decode(p, sr=SR):
    """Any sound file macOS reads, as mono floats at `sr`."""
    with tempfile.TemporaryDirectory() as d:
        out = Path(d) / 'x.wav'
        subprocess.run(['afconvert', '-f', 'WAVE', '-d', f'LEI16@{sr}', '-c', '1', '-r', '127', str(p), str(out)], check=True)
        b = out.read_bytes()
    k = b.index(b'data') + 8
    return np.frombuffer(b[k:k + (len(b) - k) // 2 * 2], dtype='<i2').astype(np.float32) / 32768


def clean(files, outdir):
    """Each recording without its noise, as outdir/<same name>, 24 kHz, the same number of samples. Done ones are kept."""
    outdir.mkdir(parents=True, exist_ok=True)
    todo = [f for f in files if not (outdir / f.name).exists()]
    for i in range(0, len(todo), 20):
        with tempfile.TemporaryDirectory() as d:
            a, b = Path(d) / 'in', Path(d) / 'out'
            a.mkdir(); b.mkdir()
            for f in todo[i:i + 20]:
                subprocess.run(['afconvert', '-f', 'WAVE', '-d', 'LEI16@48000', '-c', '1', '-r', '127', str(f), str(a / f.name)], check=True)
            subprocess.run([str(FILTER), '-D', '-a', str(LIMIT_DB), '-o', str(b)] + [str(a / f.name) for f in todo[i:i + 20]], check=True, capture_output=True)
            for f in todo[i:i + 20]:
                x, was = decode(b / f.name), read_wav(f)
                x = np.pad(x, (0, max(0, len(was) - len(x))))[:len(was)]
                write_wav(outdir / f.name, never_louder(x, was))
    return len(todo)


def never_louder(x, was, hop=SR // 200):
    """The filter smears a puff of sound into the 20 to 50 ms before a word that starts out of silence (矮: -97 dB there
    as recorded, -46 dB after it). So wherever its result is louder than the recording was, it is turned down to that."""
    m = len(x) // hop
    if m < 2:
        return x
    r = lambda y: np.sqrt((y[:m * hop].reshape(m, hop) ** 2).mean(1) + 1e-12)
    g = np.minimum(1, r(was) / r(x))
    return x * np.interp(np.arange(len(x)), np.arange(m) * hop + hop / 2, g).astype(np.float32)


def frames(x):
    m = len(x) // HOP
    return np.sqrt((x[:m * HOP].reshape(m, HOP) ** 2).mean(1) + 1e-12)


def ending(rms, e, hi, loud):
    """Where a word has really died away: from frame e (where it stopped being loud) on, at most a quarter of a second and
    never past `hi`. A third tone, -n and -ng fade slowly, and a cut there is heard as a swallowed word."""
    stop = min(hi, e + 25)
    while e < stop and rms[e] > loud * 0.006:
        e += 1
    return e


def beginning(rms, s, lo, loud):
    """The same at the front: f, s, z, zh and c start as a quiet hiss, well before the word is loud."""
    stop = max(lo, s - 20)
    while s > stop and rms[s - 1] > loud * 0.006:
        s -= 1
    return s


def finish(x, target=0.11):
    """Fades (10 ms in, 40 ms out) and one loudness for every clip, without clipping."""
    x = x.copy()
    a, b = SR // 100, SR * 4 // 100
    x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b)
    gain = target / max(1e-4, float(np.percentile(frames(x), 85)))
    return x * min(gain, 0.95 / max(1e-4, float(np.abs(x).max())))


def mp3(x, kbps=48):
    import lameenc
    e = lameenc.Encoder(); e.set_bit_rate(kbps); e.set_in_sample_rate(SR); e.set_channels(1); e.set_quality(2); e.silence()
    return bytes(e.encode((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()) + e.flush())
