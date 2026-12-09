import json, re, difflib, subprocess, sys
sys.path.insert(0, '/tmp/narwall-video'); from lines import L
EL = {  # line texts as typed into ElevenLabs
 3: None}
def norm(w): return re.sub(r'[^a-z0-9]', '', w.lower())
OUT = sys.argv[1]; import os; os.makedirs(OUT, exist_ok=True)
fix = {'G L M five point two': 'GLM five point two', 'Synthetic dot U K': 'Synthetic dot U K', 'H T T P S': 'HTTPS', 'synthetic dot U K.': 'Synthetic dot U K.'}
gi = 0
for b in range(1, 6):
    lines = [s for (bb, s, c) in L if bb == b]
    lines = [l.replace('G L M five point two', 'GLM five point two').replace('H T T P S', 'HTTPS') for l in lines]
    d = json.load(open(f'b{b}_take0.json'))
    heard = [w for s in d['segments'] for w in s['words']]
    hw = [norm(w['word']) for w in heard]
    sw, owner = [], []
    for k, l in enumerate(lines):
        for w in l.split(): sw.append(norm(w)); owner.append(k)
    sm = difflib.SequenceMatcher(None, sw, hw, autojunk=False)
    m = {}
    for blk in sm.get_matching_blocks():
        for j in range(blk.size): m[blk.a + j] = blk.b + j
    starts = []
    for k in range(len(lines)):
        idxs = [i for i, o in enumerate(owner) if o == k]
        hs = [m[i] for i in idxs if i in m]
        if not hs: print('NO MATCH', b, k, lines[k]); sys.exit(1)
        starts.append((min(hs), max(hs)))
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'b{b}_take0.mp3']))
    for k, (a, z) in enumerate(starts):
        t0 = 0 if k == 0 else (heard[starts[k - 1][1]]['end'] + heard[a]['start']) / 2
        t1 = dur if k == len(starts) - 1 else (heard[z]['end'] + heard[starts[k + 1][0]]['start']) / 2
        t0 = max(0, t0 - 0.02); 
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'b{b}_take0.mp3', '-ss', f'{t0:.3f}', '-to', f'{t1:.3f}', '-ar', '48000', '-ac', '1',
                        f'{OUT}/l{gi:02d}.wav'], check=True)
        print(gi, round(t1 - t0, 2), lines[k][:50]); gi += 1
