"""Narwall 90 s hackathon video renderer.
Timeline is driven by the voice files in a folder (one wav per line, lNN.wav).
Usage: render.py VO_DIR OUT.mp4 [--silent]   (--silent: video with captions only, no audio)
"""
import sys, os, math, wave, subprocess, json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lines import L

VO, OUT = sys.argv[1], sys.argv[2]
SILENT = '--silent' in sys.argv
W, H, FPS = 1920, 1080, 30
M = 104  # safe margin
INK = (48, 47, 44); CREAM = (247, 245, 238); TINT = (237, 232, 217); CLAY = (178, 58, 31)
OLIVE = (74, 97, 56); ULTRA = (28, 31, 171); MUTE = (122, 118, 106); LINE = (214, 208, 190)
BR = '/Volumes/ZX20/Projects/Synthetiq AI/design/narwall-pitch/video/brand/'
ST = '/Volumes/ZX20/Projects/Synthetiq AI/design/narwall-pitch/video/store/'

def F(kind, size):
    p = {'serif': ('/System/Library/Fonts/Supplemental/Charter.ttc', 0), 'serifb': ('/System/Library/Fonts/Supplemental/Charter.ttc', 3),
         'sans': ('/System/Library/Fonts/HelveticaNeue.ttc', 0), 'sansm': ('/System/Library/Fonts/HelveticaNeue.ttc', 10),
         'sansb': ('/System/Library/Fonts/HelveticaNeue.ttc', 1), 'mono': ('/System/Library/Fonts/Menlo.ttc', 0)}[kind]
    return ImageFont.truetype(p[0], size, index=p[1])

# ---------- timeline from voice ----------
GAP, BEAT_GAP, LEAD, TAIL = float(os.environ.get("GAP", 0.28)), 1.1, 0.7, 2.6
times = []; t = LEAD; prev_beat = 1
for i, (b, _, cap) in enumerate(L):
    w = wave.open(os.path.join(VO, f'l{i:02d}.wav')); d = w.getnframes() / w.getframerate()
    if b != prev_beat: t += BEAT_GAP
    times.append((t, t + d)); t += d + GAP; prev_beat = b
TOTAL = t + TAIL
beat_start = {}
for i, (b, _, _) in enumerate(L):
    beat_start.setdefault(b, times[i][0])
# transitions centred in the gap before each beat
TRANS = {b: beat_start[b] - BEAT_GAP / 2 - GAP / 2 for b in beat_start if b > 1}
def cue(i): return times[i][0]
idx = {}  # first line index of each beat
for i, (b, _, _) in enumerate(L): idx.setdefault(b, i)

# ---------- helpers ----------
def ease(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3
def ease_io(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def text_img(txt, font, fill, spacing=0, track=0):
    d = ImageDraw.Draw(Image.new('L', (1, 1)))
    if track:
        ws = [d.textlength(c, font=font) + track for c in txt]; tw = int(sum(ws)) + 4
    else:
        tw = int(d.textlength(txt, font=font)) + 4
    asc, desc = font.getmetrics(); im = Image.new('RGBA', (tw, asc + desc + 4), (0, 0, 0, 0)); dd = ImageDraw.Draw(im)
    if track:
        x = 0
        for c, wc in zip(txt, ws): dd.text((x, 0), c, font=font, fill=fill); x += wc
    else:
        dd.text((0, 0), txt, font=font, fill=fill)
    return im

def wrap(txt, font, width):
    d = ImageDraw.Draw(Image.new('L', (1, 1))); out, cur = [], ''
    for wd in txt.split():
        tr = (cur + ' ' + wd).strip()
        if d.textlength(tr, font=font) <= width: cur = tr
        else: out.append(cur); cur = wd
    if cur: out.append(cur)
    return out

def para(txt, font, fill, width, lh=1.3):
    ls = wrap(txt, font, width); asc, desc = font.getmetrics(); h = int((asc + desc) * lh)
    im = Image.new('RGBA', (width, h * len(ls) + 6), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for k, l in enumerate(ls): d.text((0, k * h), l, font=font, fill=fill)
    return im

def rrect(w, h, fill, r=18, outline=None, ow=2):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); ImageDraw.Draw(im).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=fill, outline=outline, width=ow)
    return im

def load(p, h=None, w=None):
    im = Image.open(p).convert('RGBA'); im = im.crop(im.getbbox())
    if h: im = im.resize((max(1, int(im.width * h / im.height)), h), Image.LANCZOS)
    if w: im = im.resize((w, max(1, int(im.height * w / im.width))), Image.LANCZOS)
    return im

def alpha(im, a):
    if a >= 1: return im
    im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v * a))); return im

class Dyn:
    """element drawn by a function f(t) -> (image, x, y) or None"""
    def __init__(s, f): s.f = f
    def draw(s, fr, t):
        r = s.f(t)
        if r: fr.alpha_composite(r[0], (int(r[1]), int(r[2])))

class E:
    """element: image at (x,y), appears at t0 (rise + fade), optional t_out fade, optional zoom-in"""
    def __init__(s, im, x, y, t0, rise=26, dur=0.7, zoom=False, t_out=None, dx=0):
        s.im, s.x, s.y, s.t0, s.rise, s.dur, s.zoom, s.t_out, s.dx = im, x, y, t0, rise, dur, zoom, t_out, dx
    def draw(s, fr, t):
        if t < s.t0: return
        p = ease((t - s.t0) / s.dur); a = p
        if s.t_out is not None and t > s.t_out: a *= 1 - ease_io((t - s.t_out) / 0.45)
        if a <= 0.01: return
        im = s.im
        if s.zoom and p < 1:
            sc = 0.86 + 0.14 * p; im = im.resize((max(1, int(im.width * sc)), max(1, int(im.height * sc))), Image.BILINEAR)
            x = s.x + (s.im.width - im.width) // 2; y = s.y + (s.im.height - im.height) // 2
        else:
            x, y = s.x + int(s.dx * (1 - p)), s.y + int(s.rise * (1 - p))
        fr.alpha_composite(alpha(im, a), (int(x), int(y)))

MARK = load(BR + 'mark.png'); MARK_R = load(BR + 'mark-reverse.png')
LOGO = load(BR + 'logo.png', h=120); LOGO_R = load(BR + 'logo-reverse.png', h=210)
SQ = load(BR + 'synthetiq.png', h=84); QR = load(BR + 'qr-synthetiq.png', h=360)

def header(els, kicker, title, t0, dark=False):
    k = text_img(kicker.upper(), F('sansb', 20), CLAY, track=4)
    els.append(E(k, M, 92, t0, rise=0))
    els.append(E(text_img(title, F('serif', 62), CREAM if dark else INK), M, 128, t0 + 0.15))
    tag = text_img('NARWALL  ·  by Synthetiq', F('sans', 19), MUTE, track=2)
    els.append(E(tag, W - M - tag.width - 56, 98, t0, rise=0))
    mk = load(BR + ('mark-reverse.png' if dark else 'mark.png'), h=46)
    els.append(E(mk, W - M - mk.width, 86, t0, rise=0))

def base(color):
    return Image.new('RGBA', (W, H), color + (255,))

# ---------- scenes: each returns (bg colour, [elements]) ----------
def scene1():
    els = []; t0 = beat_start[1] - 0.5
    header(els, 'The problem', 'Three real attacks this year', t0)
    data = [('Hugging Face', 'July 2026', '136', 'secret keys read', "OpenAI's own test agents escaped their sandbox and got into the live platform.", 0, 1),
            ('French supermarkets', 'October 2026', '50°C', 'inside the fridges', 'Hackers took over store fridges at 350+ supermarkets. Food spoiled.', 2, 2),
            ('DoorDash', 'Oct to Nov 2026', 'AI', 'used by the attackers', 'DoorDash says its attackers used AI tools. Names and addresses taken.', 3, 3)]
    cw, ch, gap = 544, 600, 44; y = 290
    for k, (who, when, big, unit, body, c_in, c_num) in enumerate(data):
        x = M + k * (cw + gap); ti = cue(c_in)
        els.append(E(rrect(cw, ch, TINT + (255,), 20), x, y, ti))
        els.append(E(text_img(who, F('serifb', 36), INK), x + 44, y + 44, ti + 0.1))
        els.append(E(text_img(when, F('sans', 22), MUTE), x + 44, y + 98, ti + 0.1))
        els.append(E(text_img(big, F('serif', 150), CLAY), x + 40, y + 140, cue(c_num) + (0.6 if k == 0 else 0.25), zoom=True, dur=0.9))
        els.append(E(text_img(unit, F('sans', 26), INK), x + 44, y + 330, cue(c_num) + (0.8 if k == 0 else 0.45)))
        els.append(E(para(body, F('sans', 25), INK, cw - 88), x + 44, y + 400, ti + 0.4))
    src = text_img('Sources: Hugging Face technical timeline · NBC News · Cybersecurity Dive', F('sans', 18), MUTE)
    els.append(E(src, M, H - 46, cue(1), rise=0))
    return CREAM, els

def scene2():
    els = []; t0 = TRANS[2]
    header(els, 'The twist', 'Hugging Face asked AI for help', t0 + 0.4)
    y = 300
    for k, (name, co) in enumerate([('Claude Opus', 'Anthropic'), ('Fable', 'Anthropic')]):
        ti = cue(idx[2] + 1) + k * 0.45; yy = y + k * 150
        els.append(E(rrect(760, 124, TINT + (255,), 18), M, yy, ti))
        c = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(c); d.ellipse((0, 0, 63, 63), fill=CLAY)
        d.line((20, 20, 44, 44), fill=CREAM, width=6); d.line((44, 20, 20, 44), fill=CREAM, width=6)
        els.append(E(c, M + 32, yy + 30, ti + 0.1))
        els.append(E(text_img(name, F('serifb', 38), INK), M + 124, yy + 24, ti + 0.1))
        els.append(E(text_img(co, F('sans', 20), MUTE), M + 126, yy + 76, ti + 0.1))
        r = text_img('REFUSED MUCH OF THE WORK', F('sansb', 18), CLAY, track=2)
        els.append(E(r, M + 760 - 36 - r.width, yy + 52, ti + 0.3))
    ti = cue(idx[2] + 2); x = 1020
    els.append(E(text_img('→', F('mono', 60), MUTE), x - 104, 384, ti, rise=0))
    els.append(E(rrect(W - M - x, 274, INK + (255,), 20), x, y, ti))
    c = Image.new('RGBA', (70, 70), (0, 0, 0, 0)); d = ImageDraw.Draw(c); d.ellipse((0, 0, 69, 69), fill=OLIVE)
    d.line((19, 36, 31, 48), fill=CREAM, width=6); d.line((31, 48, 52, 22), fill=CREAM, width=6)
    els.append(E(c, x + 44, y + 44, ti + 0.15))
    els.append(E(text_img('GLM-5.2', F('serifb', 52), CREAM), x + 140, y + 44, ti + 0.15))
    els.append(E(para('An open model from Z.ai, run on Hugging Face’s own servers. It did the job.', F('sans', 27), (220, 215, 200), W - M - x - 88), x + 44, y + 140, ti + 0.35))
    q = para('“Their safety guardrails treated reverse-engineering an exploit the same as launching one.”', F('serif', 30), MUTE, 1500)
    els.append(E(q, M, 640, ti + 1.0))
    els.append(E(text_img('Hugging Face, technical timeline, July 2026', F('sans', 19), MUTE), M, 690 + q.height - 40, ti + 1.1))
    els.append(E(text_img('Defenders need AI that will do the security work.', F('serifb', 52), INK), M, 820, cue(idx[2] + 3)))
    return CREAM, els

def scene3a():  # logo on ink
    els = []; t0 = TRANS[3]
    ghost = alpha(load(BR + 'mark-reverse.png', h=1250), 0.06)
    els.append(E(ghost, W - 760, -60, t0 + 0.3, rise=0, dur=1.2))
    els.append(E(LOGO_R, (W - LOGO_R.width) // 2, 330, t0 + 0.5, dur=1.0))
    s = text_img('AI security checks for small teams', F('serif', 44), CREAM)
    els.append(E(s, (W - s.width) // 2, 600, t0 + 0.9))
    s2 = text_img('part of Synthetiq', F('sans', 26), (190, 185, 170), track=2)
    els.append(E(s2, (W - s2.width) // 2, 680, t0 + 1.1))
    return INK, els

def scene3b():
    els = []; t0 = cue(idx[3] + 1) - 0.35; c1 = cue(idx[3] + 1)
    header(els, 'How it works', 'Connect. Confirm. Check.', t0)
    x, y, fw = M, 300, 1100
    els.append(E(text_img('WEBSITE', F('sansb', 18), MUTE, track=3), x, y - 34, t0 + 0.2, rise=0))
    box = rrect(fw, 104, (255, 254, 250, 255), 18, outline=LINE, ow=3)
    els.append(E(box, x, y, t0 + 0.2))
    site = 'synthetiq.uk'
    def typed(t):
        if t < c1: return None
        n = min(len(site), int((t - c1) / 0.09)); im = text_img('https://' + site[:n], F('sans', 44), INK)
        if n < len(site) and int(t * 3) % 2 == 0:
            ImageDraw.Draw(im).line((im.width - 2, 6, im.width - 2, im.height - 8), fill=INK, width=3)
        return im, x + 36, y + 24
    els.append(Dyn(typed))
    btn = rrect(250, 104, INK + (255,), 18); bt = text_img('Connect', F('sansm', 34), CREAM); btn.alpha_composite(bt, ((250 - bt.width) // 2, 30))
    els.append(E(btn, x + fw + 24, y, c1 + 1.3, rise=0, dur=0.4))
    c = Image.new('RGBA', (52, 52), (0, 0, 0, 0)); d = ImageDraw.Draw(c); d.ellipse((0, 0, 51, 51), fill=OLIVE)
    d.line((14, 27, 23, 36), fill=CREAM, width=5); d.line((23, 36, 39, 16), fill=CREAM, width=5)
    own = Image.new('RGBA', (900, 56), (0, 0, 0, 0)); own.alpha_composite(c, (0, 2)); own.alpha_composite(text_img('Ownership confirmed through Cloudflare', F('sansm', 32), OLIVE), (70, 8))
    els.append(E(own, x, y + 134, c1 + 1.9))
    # settings (not built yet)
    c2 = cue(idx[3] + 2); yy = y + 240
    def setting(label, val, xx, ww):
        b = rrect(ww, 150, TINT + (255,), 18); b.alpha_composite(text_img(label, F('sansm', 28), INK), (30, 26)); b.alpha_composite(val, (30, 78))
        bd = text_img('COMING NEXT', F('sansb', 15), CLAY, track=2); bb = rrect(bd.width + 26, 34, (0, 0, 0, 0), 17, outline=CLAY); bb.alpha_composite(bd, (13, 8))
        b.alpha_composite(bb, (ww - bb.width - 24, 24)); return b
    sl = Image.new('RGBA', (420, 40), (0, 0, 0, 0)); d = ImageDraw.Draw(sl); d.rounded_rectangle((0, 16, 419, 24), 4, fill=LINE); d.rounded_rectangle((0, 16, 250, 24), 4, fill=CLAY); d.ellipse((236, 6, 264, 34), fill=CLAY)
    els.append(E(setting('How far the test may go', sl, x, 560), x, yy, c2))
    cap = text_img('£  spending cap', F('sans', 32), MUTE)
    els.append(E(setting('Most you want to spend', cap, x + 590, 560), x + 590, yy, c2 + 0.4))
    # quick / deep
    c3, c4 = cue(idx[3] + 3), cue(idx[3] + 4); qx = x + 1180
    def toggle(t):
        if t < c3: return None
        deep = t >= c4; a = min(1, (t - c3) / 0.5)
        b = rrect(W - M - qx, 150, TINT + (255,), 18)
        b.alpha_composite(text_img('Check type', F('sansm', 28), INK), (30, 26))
        bd = text_img('COMING NEXT', F('sansb', 15), CLAY, track=2); bb = rrect(bd.width + 26, 34, (0, 0, 0, 0), 17, outline=CLAY); bb.alpha_composite(bd, (13, 8)); b.alpha_composite(bb, (b.width - bb.width - 24, 24))
        for k, (nm, on) in enumerate([('Quick', not deep), ('Deep', deep)]):
            pill = rrect(170, 56, (INK if on else (255, 254, 250)) + (255,), 28, outline=None if on else LINE)
            tt = text_img(nm, F('sansm', 26), CREAM if on else INK); pill.alpha_composite(tt, ((170 - tt.width) // 2, 13)); b.alpha_composite(pill, (30 + k * 186, 76))
        return alpha(b, a), qx, yy
    els.append(Dyn(toggle))
    expl = {0: 'Quick: looks only. From pennies.', 1: 'Deep: plays the attacker, inside your limits.'}
    els.append(E(text_img(expl[0], F('serif', 40), INK), x, yy + 190, c3, t_out=c4 - 0.3))
    els.append(E(text_img(expl[1], F('serif', 40), INK), x, yy + 190, c4))
    note = text_img('Settings marked “Coming next” are not built yet. Prices are not final.', F('sans', 20), MUTE)
    els.append(E(note, M, H - 46, c2, rise=0))
    return CREAM, els

def scene3c():  # the real Hermes conversation, verbatim excerpts
    els = []; t0 = cue(idx[3] + 5) - 0.35
    k = text_img('THE REAL RUN', F('sansb', 20), CLAY, track=4); els.append(E(k, M, 92, t0, rise=0))
    els.append(E(text_img('Results come back in a chat', F('serif', 62), INK), M, 128, t0 + 0.1))
    x, y, w, h = M, 260, W - 2 * M, 560
    win = rrect(w, h, (255, 254, 250, 255), 18, outline=LINE, ow=2)
    d = ImageDraw.Draw(win); d.rounded_rectangle((0, 0, w - 1, 58), 18, fill=TINT); d.rectangle((0, 40, w - 1, 58), fill=TINT)
    for j, c in enumerate([(205, 90, 70), (215, 170, 70), (110, 150, 90)]): d.ellipse((22 + j * 28, 21, 38 + j * 28, 37), fill=c)
    d.text((130, 17), 'Hermes  ·  Narwall session  ·  9 Dec 2026, 15:09 UTC', font=F('sans', 21), fill=MUTE)
    els.append(E(win, x, y, t0))
    # user bubble (verbatim)
    ut = text_img('ok do the pen test full deep one on Synthetiq.uk pls', F('sans', 27), CREAM)
    ub = rrect(ut.width + 48, ut.height + 30, INK + (255,), 22); ub.alpha_composite(ut, (24, 13))
    els.append(E(ub, x + w - 40 - ub.width, y + 88, t0 + 0.35))
    act = text_img('99 requests  ·  96 paced at 2 s  ·  no throttling  ·  6 min', F('mono', 20), MUTE)
    els.append(E(act, x + 40, y + 176, t0 + 0.9, rise=0))
    paras = ['Ran it live. 99 requests (96 paced at 2 s, 3 out-of-band), no throttling, no 5xx. Result: the host is configured in two halves, and the half with the sign-in form is the bare one.',
             'Fix order: turn on Cloudflare Always Use HTTPS (one toggle, no deploy), then the HSTS header, then lift the /chat/ CSP to the shared edge rule for the host …',
             'Not a pentest verdict — one host, unauthenticated, no logic reached.']
    yy = y + 226
    for j, p in enumerate(paras):
        im = para(p, F('sansm' if j == 0 else 'sans', 31), INK if j < 2 else CLAY, w - 120, lh=1.35)
        els.append(E(im, x + 40, yy, t0 + 1.3 + j * 1.5)); yy += im.height + 22
    note = text_img('Verbatim excerpts from the real session, restyled for video. Nothing reworded.', F('sans', 20), MUTE)
    els.append(E(note, M, H - 46, t0 + 0.5, rise=0))
    return CREAM, els

def scene4():
    els = []; t0 = TRANS[4] + 0.3; i0 = idx[4]
    k = text_img('THE PROOF', F('sansb', 20), CLAY, track=4); els.append(E(k, M, 92, t0, rise=0))
    t1 = text_img('We tested ', F('serif', 62), INK); t2 = text_img('Synthetiq', F('serif', 62), ULTRA); t3 = text_img(' first', F('serif', 62), INK)
    tt = Image.new('RGBA', (t1.width + t2.width + t3.width, t1.height), (0, 0, 0, 0)); tt.alpha_composite(t1, (0, 0)); tt.alpha_composite(t2, (t1.width - 4, 0)); tt.alpha_composite(t3, (t1.width + t2.width - 8, 0))
    els.append(E(tt, M, 128, cue(i0)))
    # left: Synthetiq card
    lw, lh, y = 470, 620, 270
    els.append(E(rrect(lw, lh, INK + (255,), 20), M, y, cue(i0)))
    els.append(E(SQ, M + 40, y + 40, cue(i0) + 0.2))
    els.append(E(text_img('Synthetiq', F('serifb', 40), CREAM), M + 140, y + 58, cue(i0) + 0.2))
    els.append(E(text_img('250K+', F('serif', 104), CREAM), M + 36, y + 170, cue(i0 + 1), zoom=True, dur=0.9))
    els.append(E(text_img('users worldwide · 12 apps', F('sans', 25), (200, 195, 180)), M + 42, y + 300, cue(i0 + 1) + 0.3))
    icons = ['6757483803.png', '6792601257.png', '6796673925.png', '6804279853.png', '6755254632.png']
    for j, ic in enumerate(icons):
        im = load(ST + ic, h=66); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), 15, fill=255); im.putalpha(m)
        els.append(E(im, M + 40 + j * 80, y + 370, cue(i0 + 1) + 0.4 + j * 0.08))
    els.append(E(para('Live on the App Store. A privacy-first software studio.', F('sans', 23), (200, 195, 180), lw - 80), M + 40, y + 470, cue(i0 + 1) + 0.8))
    # right: evidence window (lines i0+2 .. i0+3) then findings
    rx = M + lw + 40; rw = W - M - rx
    ev_out = cue(i0 + 4) - 0.2
    ROWS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ledger_rows.json')))
    ta, tb = cue(i0 + 2), cue(i0 + 3) + 0.8
    def tick(t):
        if t < ta - 0.1 or t > ev_out + 0.45: return None
        a = min(1, (t - ta + 0.1) / 0.4) * (1 - ease_io((t - ev_out) / 0.45) if t > ev_out else 1)
        n = max(1, min(99, int(1 + 98 * ease_io((t - ta) / (tb - ta)))))
        win = rrect(rw, 470, (30, 30, 28, 255), 16); d = ImageDraw.Draw(win)
        for j, c in enumerate([(205, 90, 70), (215, 170, 70), (110, 150, 90)]): d.ellipse((24 + j * 30, 22, 42 + j * 30, 40), fill=c)
        d.text((130, 18), 'real run on synthetiq.uk  ·  9 Dec 2026  ·  requests 2 s apart', font=F('mono', 19), fill=(170, 165, 150))
        shown = ROWS[max(0, min(n, 96) - 7):min(n, 96)]
        for j, (m_, u_, st_, nt_) in enumerate(shown):
            yy = 70 + j * 46; col = (225, 220, 205)
            d.text((40, yy), f'{m_:<9}{u_}', font=F('mono', 22), fill=col)
            sc = (150, 185, 120) if st_ < 300 else (235, 150, 120)
            d.text((rw - 420, yy), str(st_), font=F('mono', 22), fill=sc)
            if nt_: d.text((rw - 360, yy + 2), nt_, font=F('mono', 17), fill=(150, 145, 130))
        cnt = text_img(f'{n}', F('serifb', 64), CREAM); win.alpha_composite(cnt, (rw - 40 - cnt.width, 380))
        win.alpha_composite(text_img('requests', F('sans', 20), (170, 165, 150)), (rw - 40 - cnt.width - 100, 418))
        return alpha(win, a), rx, y
    els.append(Dyn(tick))
    cap = text_img('Real lines from the run’s request log. Unauthenticated, one host.', F('sans', 20), MUTE)
    els.append(E(cap, rx, y + 490, cue(i0 + 2) + 0.3, rise=0, t_out=ev_out))
    stat = text_img('99 requests  ·  4 confirmed problems', F('serifb', 44), INK)
    els.append(E(stat, rx, y + 540, cue(i0 + 3), t_out=ev_out))
    # findings
    fy = y; t_f = cue(i0 + 4)
    hdr = text_img('WHAT NARWALL FOUND', F('sansb', 18), CLAY, track=3); hdr2 = text_img('WHAT WE ARE FIXING', F('sansb', 18), OLIVE, track=3)
    els.append(E(hdr, rx, fy, t_f + 0.1, rise=0)); els.append(E(hdr2, rx + 640, fy, t_f + 0.1, rise=0))
    finds = [('The site still loads without HTTPS', 'Medium', 'Force HTTPS on every visit', i0 + 4, 0),
             ('Browsers aren’t told to stay on HTTPS', 'Low', 'Add the HSTS header', i0 + 5, 0),
             ('Sign-in page has no script protection', 'Low', 'Copy the chat page’s protection', i0 + 6, 0),
             ('Two security setups on one site', 'Medium', 'One strict setup everywhere', i0 + 6, 1.6)]
    for j, (f, sev, fix, ci, dl) in enumerate(finds):
        yy = fy + 44 + j * 100; ti = cue(ci) + dl
        els.append(E(rrect(rw, 96, TINT + (255,), 16), rx, yy, ti))
        sv = text_img(sev.upper(), F('sansb', 15), CLAY, track=2)
        els.append(E(sv, rx + 28, yy + 16, ti + 0.1))
        els.append(E(text_img(f, F('sansm', 27), INK), rx + 28, yy + 44, ti + 0.1))
        fx = text_img(fix, F('sans', 25), OLIVE); ar = text_img('→', F('mono', 25), OLIVE); fi = Image.new('RGBA', (ar.width + 14 + fx.width, max(ar.height, fx.height)), (0, 0, 0, 0)); fi.alpha_composite(ar, (0, 0)); fi.alpha_composite(fx, (ar.width + 14, 0))
        els.append(E(fi, rx + 640, yy + 34, ti + 0.6, rise=0, dx=60, dur=0.6))
    ok_t = cue(i0 + 7)
    okb = rrect(rw, 96, (226, 232, 214, 255), 16)
    c = Image.new('RGBA', (48, 48), (0, 0, 0, 0)); dd = ImageDraw.Draw(c); dd.ellipse((0, 0, 47, 47), fill=OLIVE)
    dd.line((13, 25, 21, 33), fill=CREAM, width=5); dd.line((21, 33, 36, 15), fill=CREAM, width=5)
    okb.alpha_composite(c, (26, 24)); okb.alpha_composite(text_img('No leaked keys in 1.7 MB of shipped JavaScript. No source maps.', F('sansm', 26), OLIVE), (96, 30))
    els.append(E(okb, rx, fy + 44 + 4 * 100, ok_t))
    lim = para('Unauthenticated, one host, 9 Dec 2026. Signed-in pages and the API host were not tested. Not a full pentest.', F('sans', 20), MUTE, rw)
    els.append(E(lim, rx, fy + 44 + 5 * 100 - 4, ok_t + 0.4, rise=0))
    rc_t = cue(i0 + 9)
    rc = rrect(rw, 66, (30, 30, 28, 255), 14); d = ImageDraw.Draw(rc)
    d.text((24, 10), 'RE-CHECK AFTER THE FIX', font=F('sansb', 15), fill=(235, 150, 120))
    d.text((24, 32), '$ curl -sI http://synthetiq.uk/   expect 301 → https://', font=F('mono', 22), fill=(225, 220, 205))
    els.append(E(rc, rx, fy + 44 + 5 * 100 + 34, rc_t))
    return CREAM, els

def scene5():
    els = []; t0 = TRANS[5]; i0 = idx[5]
    ghost = alpha(load(BR + 'mark-reverse.png', h=1300), 0.06)
    els.append(E(ghost, -180, -40, t0 + 0.3, rise=0, dur=1.2))
    lg = load(BR + 'logo-reverse.png', h=130)
    els.append(E(lg, M + 40, 190, cue(i0)))
    pt = text_img('part of Synthetiq', F('sans', 28), (200, 195, 180), track=1)
    sq = load(BR + 'synthetiq.png', h=44)
    els.append(E(sq, M + 44, 368, cue(i0) + 0.3)); els.append(E(pt, M + 104, 374, cue(i0) + 0.3))
    els.append(E(para('Check your app before someone else does.', F('serif', 74), CREAM, 980, lh=1.2), M + 40, 480, cue(i0 + 1)))
    bar = rrect(150, 5, CLAY + (255,), 2); els.append(E(bar, M + 44, 720, cue(i0 + 1) + 0.4, rise=0))
    card = rrect(460, 540, CREAM + (255,), 24); card.alpha_composite(QR, (50, 44))
    u = text_img('synthetiq.uk', F('serifb', 46), ULTRA); card.alpha_composite(u, ((460 - u.width) // 2, 430))
    els.append(E(card, W - M - 40 - 460, 250, cue(i0 + 2) - 0.3))
    return INK, els

SCENES = [(1, scene1()), (2, scene2()), (3, scene3a()), (31, scene3b()), (32, scene3c()), (4, scene4()), (5, scene5())]
# scene windows
win = {1: (0, TRANS[2]), 2: (TRANS[2], TRANS[3]), 3: (TRANS[3], cue(idx[3] + 1) - 0.35), 31: (cue(idx[3] + 1) - 0.35, cue(idx[3] + 5) - 0.35), 32: (cue(idx[3] + 5) - 0.35, TRANS[4]),
       4: (TRANS[4], TRANS[5]), 5: (TRANS[5], TOTAL)}

def render_scene(key, bg, els, t):
    fr = base(bg)
    for e in els: e.draw(fr, t)
    return fr

# narwhal dive: tusk-first, top-right to bottom-left, 1.1 s centred on the cut
DIVE = 1.1
def dive(fr, t, tc, dark_from):
    p = (t - (tc - DIVE / 2)) / DIVE
    if p < 0 or p > 1: return
    q = ease_io(p)
    mk = MARK if not dark_from else MARK_R
    h = 900; im = mk.resize((int(mk.width * h / mk.height), h), Image.LANCZOS).rotate(180, expand=True, resample=Image.BICUBIC)
    sx, sy = W + 200, -h - 100; ex, ey = -im.width - 200, H + 120
    x = sx + (ex - sx) * q; y = sy + (ey - sy) * q
    fr.alpha_composite(im, (int(x), int(y)))

def captions(fr, t):
    for i, (b, _, cap) in enumerate(L):
        a0, a1 = times[i]
        if a0 - 0.1 <= t <= a1 + 0.15:
            a = min(1, (t - a0 + 0.1) / 0.2, (a1 + 0.15 - t) / 0.2)
            tx = text_img(cap, F('sansm', 38), CREAM)
            pill = rrect(tx.width + 56, tx.height + 26, (48, 47, 44, 225), 22)
            pill.alpha_composite(tx, (28, 11))
            fr.alpha_composite(alpha(pill, max(0, a)), ((W - pill.width) // 2, H - 128))

def frame(t):
    cur = None
    for key, (bg, els) in SCENES:
        a, b = win[key]
        if a <= t < b: cur = (key, bg, els)
    if cur is None: cur = (SCENES[-1][0],) + SCENES[-1][1]
    key, bg, els = cur
    fr = render_scene(key, bg, els, t)
    # crossfade 0.35 s into each scene
    a, _ = win[key]
    if t - a < 0.35 and key != 1:
        prev = [k for k, _ in SCENES][[k for k, _ in SCENES].index(key) - 1]
        pb, pe = dict(SCENES)[prev]
        old = render_scene(prev, pb, pe, t)
        fr = Image.blend(old, fr, ease_io((t - a) / 0.35))
    for b2, tc in TRANS.items():
        dive(fr, t, tc, dark_from=(b2 == 4))
    captions(fr, t)
    return fr.convert('RGB')

if __name__ == '__main__':
    if '--still' in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index('--still') + 1].split(',')]
        for tt in ts: frame(tt).save(f'{OUT}_{tt:05.1f}.jpg', quality=85)
        print('total', round(TOTAL, 1)); sys.exit()
    n = int(TOTAL * FPS)
    tmpv = OUT + '.video.mp4'
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', tmpv], stdin=subprocess.PIPE)
    for f in range(n):
        p.stdin.write(frame(f / FPS).tobytes())
        if f % 300 == 0: print('frame', f, '/', n, flush=True)
    p.stdin.close(); p.wait()
    # captions file
    def ts_(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{int(s):02d},{int((s % 1) * 1000):03d}'
    with open(OUT.rsplit('.', 1)[0] + '.srt', 'w') as fsrt:
        for i, (b, _, cap) in enumerate(L): fsrt.write(f'{i + 1}\n{ts_(times[i][0])} --> {ts_(times[i][1])}\n{cap}\n\n')
    json.dump({'total': TOTAL, 'lines': [{'t0': a, 't1': b2, 'caption': L[i][2]} for i, (a, b2) in enumerate(times)]}, open(OUT.rsplit('.', 1)[0] + '.timing.json', 'w'), indent=1)
    if SILENT:
        os.replace(tmpv, OUT)
    else:
        inputs = []; filt = []
        for i in range(len(L)):
            inputs += ['-i', os.path.join(VO, f'l{i:02d}.wav')]
            filt.append(f'[{i + 1}:a]adelay={int(times[i][0] * 1000)}|{int(times[i][0] * 1000)}[a{i}]')
        mix = ''.join(f'[a{i}]' for i in range(len(L))) + f'amix=inputs={len(L)}:normalize=0,apad,atrim=0:{TOTAL:.2f}[out]'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmpv] + inputs + ['-filter_complex', ';'.join(filt) + ';' + mix,
                        '-map', '0:v', '-map', '[out]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', OUT], check=True)
        os.remove(tmpv)
    print('done', OUT, round(TOTAL, 1), 's')
