"""Synthesized horror bed for "In this town" stories: everything is made from sines and noise, so nothing needs a licence.

horror_bed(beats, words, dur, out_wav) writes a mono 32 kHz wav: music-box jingle, drone, heartbeat, slams, knocks,
creaks, a lamp fizz, a riser, and the final hit. Times come from the story timeline (beat t0 / hit, word t0).
"""
import math, random, struct, wave

SR = 32000
MELODY = [0, 4, 7, 4, 5, 9, 7, None, 7, 5, 4, 2, 0, 2, 4, 0]          # an original eight-bar ditty, semitones from C5


class Track:
    def __init__(self, dur):
        self.n = int(dur * SR) + SR; self.b = [0.0] * self.n

    def put(self, t0, samples, amp=1.0):
        i0 = int(t0 * SR)
        for k, v in enumerate(samples):
            i = i0 + k
            if 0 <= i < self.n: self.b[i] += v * amp

    def write(self, path, dur, silent=()):
        n = int(dur * SR); peak = max(1e-6, max(abs(x) for x in self.b[:n]))
        g = min(1.0, .89 / peak)
        with wave.open(str(path), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            out = bytearray()
            for i in range(n):
                t = i / SR; v = self.b[i] * g
                for a, b in silent:
                    if a <= t < b: v *= max(0.0, min(1.0, (a + .04 - t) / .04))
                out += struct.pack('<h', int(max(-1, min(1, v)) * 32767))
            w.writeframes(bytes(out))


def note(f, d=.55, decay=4.5, wob=0.0, seed=0):
    out = []
    for i in range(int(d * SR)):
        t = i / SR; ff = f * (1 + wob * math.sin(2 * math.pi * 5.3 * t + seed))
        e = math.exp(-decay * t) * min(1, t * 400)
        out.append(e * (math.sin(2 * math.pi * ff * t) + .35 * math.sin(4 * math.pi * ff * t) + .12 * math.sin(2 * math.pi * 3.01 * ff * t)))
    return out


def jingle(tr, t0, t1, step=.2, detune=0.0, slow=1.0, amp=.12, wob=.004):
    t, i = t0, 0
    while t < t1:
        s = MELODY[i % len(MELODY)]
        if s is not None:
            f = 523.25 * 2 ** (s / 12) * (1 - detune * (i / len(MELODY))) / slow
            tr.put(t, note(f, wob=wob, seed=i), amp)
        t += step * slow; i += 1


def tone(f0, f1, d, decay, amp=1.0, noise=0.0, seed=1):
    r = random.Random(seed); out, ph, lp = [], 0.0, 0.0
    for i in range(int(d * SR)):
        t = i / SR; f = f0 + (f1 - f0) * min(1, t / d); ph += 2 * math.pi * f / SR
        lp += .25 * (r.uniform(-1, 1) - lp)
        out.append(amp * math.exp(-decay * t) * min(1, t * 600) * (math.sin(ph) + noise * lp))
    return out


def noise_burst(d, decay, cutoff=.2, seed=3):
    r = random.Random(seed); out, lp = [], 0.0
    for i in range(int(d * SR)):
        t = i / SR; lp += cutoff * (r.uniform(-1, 1) - lp); out.append(math.exp(-decay * t) * lp)
    return out


def drone(tr, t0, t1, amp=.08):
    out = []
    for i in range(int((t1 - t0) * SR)):
        t = i / SR; fade = min(1, t / 1.5, (t1 - t0 - t) / .6)
        out.append(fade * (math.sin(2 * math.pi * 55 * t) + .7 * math.sin(2 * math.pi * 82.6 * t + math.sin(.7 * t)) + .4 * math.sin(2 * math.pi * 110.3 * t) * (.6 + .4 * math.sin(.4 * t))))
    tr.put(t0, out, amp)


def creak(d, f0=190, f1=120, seed=5):
    r = random.Random(seed); out, ph = [], 0.0
    for i in range(int(d * SR)):
        t = i / SR; f = f0 + (f1 - f0) * t / d + 12 * math.sin(2 * math.pi * 3 * t); ph += f / SR
        saw = 2 * (ph % 1) - 1; trem = .5 + .5 * math.sin(2 * math.pi * 17 * t + r.random() * .3)
        out.append(saw * trem * min(1, t * 8, (d - t) * 6) * .5)
    return out


def sting(d=2.6):
    return [(.25 * sum(math.sin(2 * math.pi * f * t) for f in (196, 207.6, 277.2, 392))) * math.exp(-1.6 * t) * min(1, t * 40) for t in (i / SR for i in range(int(d * SR)))]


def horror_bed(beats, words, dur, out_wav):
    B = {b['shot']: b for b in beats}
    W = lambda shot, k: [w['t0'] for w in words if w['b'] == beats.index(B[shot])][k]
    tr = Track(dur)
    off, back = B['blackout']['hit'] + .25, B['back']['t0']
    drone(tr, 0, off, .07); drone(tr, back, dur, .09)
    # the ditty: faint in the hook, clear from "music" on, slower and more out of tune as it gets closer, gone at "run"
    jingle(tr, .2, B['cap']['t0'], amp=.07)
    jingle(tr, B['nine']['hit'], B['turn']['t0'], amp=.13)
    jingle(tr, B['turn']['t0'], B['closer1']['t0'], amp=.15, detune=.03, slow=1.08, wob=.01)
    jingle(tr, B['closer1']['t0'], B['run']['t0'], amp=.17, detune=.06, slow=1.2, wob=.02)
    jingle(tr, W('twist2', 1), B['door']['t0'], amp=.09, detune=.09, slow=1.45, wob=.03)
    # hits
    tr.put(B['cap']['hit'], sting(), .5)
    for k in (1, 2): tr.put(W('lock', k), noise_burst(.35, 14, .35, k) , .9); tr.put(W('lock', k), tone(90, 50, .3, 14), .5)
    tr.put(W('lock', 3) + .02, noise_burst(.05, 90, .9, 9), .7)
    tr.put(B['flash']['hit'], noise_burst(.04, 120, .9, 4), .6)
    for shot, beats_n in (('closer1', 1), ('closer2', 2)):
        for k in range(beats_n):
            t = B[shot]['hit'] + k * .55; tr.put(t, tone(58, 40, .25, 16), .9); tr.put(t + .17, tone(52, 38, .25, 16), .7)
    tr.put(B['found']['hit'], sting(1.8), .35)
    r0 = B['run']['t0']; rise = [((i / SR) / 2.2) * random.Random(i).uniform(-1, 1) * .5 + .3 * math.sin(2 * math.pi * (200 + 300 * (i / SR)) * (i / SR)) * (i / SR) / 2.2 for i in range(int(2.2 * SR))]
    tr.put(r0, rise, .5)
    p0 = B['pound']['t0']
    for k in range(6): tr.put(p0 + .15 + k * .33, tone(95, 60, .25, 22, noise=.6, seed=k), .8)
    tr.put(B['blackout']['hit'] - .05, noise_burst(.3, 10, .6, 7), .5)
    for k in (0, 1): tr.put(B['beds']['t0'] + .3 + k * 1.2, creak(.5, 240, 200, k), .25)
    tr.put(B['door']['t0'] + .2, creak(2.4), .45)
    hit = B['monster']['hit']
    tr.put(hit, tone(70, 28, 1.6, 2.2, noise=.4), 1.0); tr.put(hit, sting(), .6)
    # the lamp-out silence and the hard cut after the last hit are absolute
    tr.write(out_wav, dur, silent=[(off, back), (hit + .9, dur + 1)])


# ---------------------------------------------------------------------------------- cue-driven bed (story.json "cues")
def ref(s, beats, words):
    """'shot.t0', 'shot.hit', 'shot.t1', 'shot.w3' (third word of that beat), each with an optional +0.2 / -0.1."""
    s = str(s); off = 0.0
    for sign in ('+', '-'):
        if sign in s[1:]:
            k = s.rindex(sign); off = float(s[k:]); s = s[:k]; break
    shot, key = s.split('.')
    i = next(j for j, b in enumerate(beats) if b['shot'] == shot)
    if key.startswith('w'): return [w['t0'] for w in words if w['b'] == i][int(key[1:])] + off
    return beats[i][key] + off


def cue_bed(cues, beats, words, dur, out_wav, cut=None):
    tr = Track(dur); R = lambda k: ref(k, beats, words)
    for c in cues:
        fx, amp = c['fx'], c.get('amp')
        if fx == 'drone': drone(tr, R(c['from']), min(dur, R(c['to'])), amp or .07)
        elif fx == 'jingle': jingle(tr, R(c['from']), R(c['to']), amp=amp or .12, detune=c.get('detune', 0), slow=c.get('slow', 1), wob=c.get('wob', .004))
        elif fx == 'hum':   # the ditty hummed: pure low sines, legato
            t, i, t1 = R(c['from']), 0, R(c['to'])
            while t < t1:
                s = MELODY[i % len(MELODY)]
                if s is not None: tr.put(t, tone(261.6 * 2 ** (s / 12), 261.6 * 2 ** (s / 12), .42, 2.0), amp or .12)
                t += .3; i += 1
        elif fx == 'sting': tr.put(R(c['at']), sting(), amp or .4)
        elif fx == 'heartbeat':
            for k in range(c.get('n', 2)):
                t = R(c['at']) + k * .6; tr.put(t, tone(58, 40, .25, 16), .9); tr.put(t + .17, tone(52, 38, .25, 16), .7)
        elif fx == 'click': tr.put(R(c['at']), noise_burst(.04, 120, .9, 4), amp or .6)
        elif fx == 'slam': t = R(c['at']); tr.put(t, noise_burst(.35, 14, .35, 2), amp or .9); tr.put(t, tone(90, 50, .3, 14), .5)
        elif fx == 'rattle':
            for k in range(c.get('n', 4)): tr.put(R(c['at']) + k * .13, noise_burst(.06, 60, .6, k + 11), amp or .5)
        elif fx == 'creak': tr.put(R(c['at']), creak(c.get('dur', 1.5)), amp or .4)
        elif fx == 'pops':
            for k in range(c.get('n', 4)): tr.put(R(c['at']) + k * c.get('step', .2), noise_burst(.18, 22, .7, k + 21), amp or .45)
        elif fx == 'riser':
            t0, t1 = R(c['from']), R(c['to']); d = t1 - t0; rr = random.Random(7)
            tr.put(t0, [((i / SR) / d) * (rr.uniform(-1, 1) * .5 + .4 * math.sin(2 * math.pi * (180 + 320 * i / SR / d) * i / SR)) for i in range(int(d * SR))], amp or .35)
        elif fx == 'boom': t = R(c['at']); tr.put(t, tone(70, 28, 1.6, 2.2, noise=.4), amp or 1.0); tr.put(t, sting(), .6)
        else: raise ValueError('unknown fx ' + fx)
    tr.write(out_wav, dur, silent=[(cut, dur + 1)] if cut else [])
