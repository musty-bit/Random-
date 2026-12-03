#!/usr/bin/env python3
"""Mix music + sound effects (booms on drops, whooshes before cuts) and encode the final MP4.

    python3 mix.py <projectDir>

Reads project.json: music, duration, bpm, firstBeat, boomBeats, whooshBeats, output.
Needs the frames from render.js in <projectDir>/out/.
"""
import json, os, subprocess, sys

proj = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
pj = json.load(open(os.path.join(proj, 'project.json')))
B, P, dur = 60 / pj['bpm'], pj['firstBeat'], pj['duration']
bt = lambda k: P + k * B
run = lambda a: subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + a, check=True, cwd=proj)

# synthesized SFX: a pitch-dropping sub boom and a pink-noise whoosh
run(['-f', 'lavfi', '-i', 'aevalsrc=0.9*sin(2*PI*(42+70*exp(-9*t))*t)*exp(-3.5*t)|0.9*sin(2*PI*(42+70*exp(-9*t))*t)*exp(-3.5*t):s=44100:d=1.4', 'sfx_boom.wav'])
run(['-f', 'lavfi', '-i', 'anoisesrc=c=pink:r=44100:a=0.6:d=0.45', '-af',
     'highpass=f=700,lowpass=f=6000,afade=t=in:d=0.3:curve=exp,afade=t=out:st=0.3:d=0.15,aformat=channel_layouts=stereo', 'sfx_whoosh.wav'])

ins, fc, labs = ['-i', pj['music']], '', []
for n, (f, beats, vol, lead) in enumerate([('sfx_boom.wav', pj.get('boomBeats', []), pj.get('boomVolume', 0.8), 0),
                                           ('sfx_whoosh.wav', pj.get('whooshBeats', []), pj.get('whooshVolume', 0.45), 0.28)]):
    for k in beats:
        ins += ['-i', f]; i = len(ins) // 2 - 1; ms = max(0, int((bt(k) - lead) * 1000))
        fc += f'[{i}]adelay={ms}|{ms},volume={vol}[s{i}];'; labs.append(f'[s{i}]')
fc += (f"[0]aresample=44100,aformat=channel_layouts=stereo,volume={pj.get('musicVolume', 0.9)},apad[m];[m]" + ''.join(labs) +
       f"amix=inputs={len(labs) + 1}:normalize=0,alimiter=limit=0.95,afade=t=out:st={dur - 1.2}:d=1.2,atrim=0:{dur}[a]")
run(ins + ['-filter_complex', fc, '-map', '[a]', '-c:a', 'pcm_s16le', 'mix.wav'])
out = pj.get('output', 'video.mp4')
run(['-framerate', '30', '-i', 'out/%05d.jpg', '-i', 'mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '17',
     '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out])
print('wrote', os.path.join(proj, out))
