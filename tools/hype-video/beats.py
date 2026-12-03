#!/usr/bin/env python3
"""Find the beat grid and the drops in a music track, so cuts land on the beat.

    python3 beats.py music.mp3            -> prints bpm, firstBeat, drops; writes beats.json next to the track

Put `bpm` and `firstBeat` into project.json. Then beat k happens at firstBeat + k * 60 / bpm,
and scenes.js addresses everything by beat number (bt(k)).
"""
import json, os, subprocess, sys
import numpy as np

src = sys.argv[1]
sr, hop, win = 22050, 256, 1024
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                     check=True, capture_output=True).stdout
x = np.frombuffer(raw, dtype=np.float32)
dur = len(x) / sr

# onset envelope (spectral flux)
spec = np.array([np.abs(np.fft.rfft(x[i:i + win] * np.hanning(win))) for i in range(0, len(x) - win, hop)])
flux = np.maximum(0, np.diff(np.log1p(spec), axis=0)).sum(1)
flux = (flux - flux.mean()) / (flux.std() + 1e-9)
fps = sr / hop
t = np.arange(len(flux)) / fps

# tempo: autocorrelation scored at 1, 2 and 4 beats
ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
best = max(((sum(np.interp(60 / bpm * fps * k, np.arange(len(ac)), ac) for k in (1, 2, 4)), bpm)
            for bpm in np.arange(70, 181, 0.25)))
bpm = float(best[1]); per = 60 / bpm
phases = np.linspace(0, per, 200, endpoint=False)
p0 = float(phases[int(np.argmax([np.interp(np.arange(p, dur, per), t, flux).sum() for p in phases]))])

# loudness per half second -> drops (big jumps up) and breaks (big dips)
seg = int(sr / 2)
rms = np.array([np.sqrt(np.mean(x[i:i + seg] ** 2)) for i in range(0, len(x) - seg, seg)])
rms = rms / (rms.max() + 1e-9)
beat = lambda s: round((s - p0) / per)
drops, breaks = [], []
for i in range(2, len(rms)):
    if rms[i] > 0.6 and rms[i - 2] < 0.45: drops.append(i / 2)
    if rms[i] < 0.4 and rms[i - 2] > 0.7: breaks.append(i / 2)
dedupe = lambda xs: [v for j, v in enumerate(xs) if j == 0 or v - xs[j - 1] > 2]
drops, breaks = dedupe(drops), dedupe(breaks)

out = {'bpm': round(bpm, 2), 'firstBeat': round(p0, 3), 'beatLength': round(per, 4), 'duration': round(dur, 2),
       'drops': [{'time': d, 'beat': beat(d)} for d in drops], 'breaks': [{'time': d, 'beat': beat(d)} for d in breaks],
       'loudnessPerHalfSecond': [round(float(v), 2) for v in rms]}
json.dump(out, open(os.path.splitext(src)[0] + '.beats.json', 'w'), indent=1)
print(f"bpm {out['bpm']}  firstBeat {out['firstBeat']}s  beat {out['beatLength']}s  duration {out['duration']}s")
print('drops :', ', '.join(f"{d['time']}s (beat {d['beat']})" for d in out['drops']) or 'none found')
print('breaks:', ', '.join(f"{d['time']}s (beat {d['beat']})" for d in out['breaks']) or 'none found')
print('loudness:', ' '.join(f'{v:.1f}' for v in rms[::2]))
