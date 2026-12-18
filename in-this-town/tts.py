#!/usr/bin/env python3
"""story.json + lang -> <out>/<lang>/beat-N.mp3 + timing.json (word timings per beat, via Edge TTS)

    tts-venv/bin/python tts.py story-01.json en build/
Markers in the text: [word] = the beat's hit word (also highlighted), *word = highlighted only.
"""
import asyncio, json, re, subprocess, sys
from pathlib import Path
import edge_tts

TOKEN = re.compile(r"\S+")

def parse(text):
    """returns (clean text, [ {w, hot, hit} ] ) for each spoken word"""
    words = []
    for tok in TOKEN.findall(text):
        hit = '[' in tok and ']' in tok
        hot = hit or tok.startswith('*')
        w = tok.replace('[', '').replace(']', '').lstrip('*')
        words.append({'w': w, 'hot': hot, 'hit': hit})
    return ' '.join(x['w'] for x in words), words

def norm(s):
    return re.sub(r"[^\w]", '', s.lower())

async def speak(text, voice, rate, mp3, tries=5, pitch='+0Hz'):
    for k in range(tries):
        try:
            return await _speak(text, voice, rate, mp3, pitch)
        except Exception as e:  # the free service drops connections now and then
            if k == tries - 1: raise
            print(f'  retry ({type(e).__name__})'); await asyncio.sleep(2 + 3 * k)

async def _speak(text, voice, rate, mp3, pitch='+0Hz'):
    com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary='WordBoundary')
    marks = []
    with open(mp3, 'wb') as f:
        async for ch in com.stream():
            if ch['type'] == 'audio':
                f.write(ch['data'])
            elif ch['type'] == 'WordBoundary':
                marks.append({'text': ch['text'], 't0': ch['offset'] / 1e7, 't1': (ch['offset'] + ch['duration']) / 1e7})
    return marks

def dur(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True, check=True)
    return float(r.stdout)

def align(words, marks):
    """give each display word the time of the matching TTS word (in order, by normalized text)"""
    j = 0
    for w in words:
        n = norm(w['w'])
        for k in range(j, len(marks)):
            m = norm(marks[k]['text'])
            if m and (m == n or n.startswith(m) or m.startswith(n)):
                w['t0'], w['t1'] = marks[k]['t0'], marks[k]['t1']; j = k + 1; break
    # words the TTS split or merged differently: put them between their neighbours
    for i, w in enumerate(words):
        if 't0' not in w:
            prev = words[i - 1]['t1'] if i else 0.0
            w['t0'] = w['t1'] = prev
    return words

async def main(story_path, lang, out):
    story = json.loads(Path(story_path).read_text(encoding='utf-8'))
    voice, rate = story['voices'][lang]
    d = Path(out) / story['title'] / lang; d.mkdir(parents=True, exist_ok=True)
    beats = []
    for i, b in enumerate(story['beats']):
        text, words = parse(b[lang])
        mp3 = d / f'beat-{i}.mp3'
        if b.get('monster'):   # pitched 5 semitones down, 0.92x speed, short room echo, lowpass: a voice that is not the narrator's
            mv, mr = story['monster_voice'][lang]; raw = d / f'beat-{i}.raw.mp3'
            marks = await speak(text, mv, mr, raw); k = 2 ** (-5 / 12); slow = .92
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af', f'aresample=48000,asetrate={48000 * k:.0f},aresample=48000,atempo={slow / k:.4f},aecho=0.8:0.55:55|110:0.32|0.2,lowpass=f=6500', str(mp3)], check=True)
            for m in marks: m['t0'] /= slow; m['t1'] /= slow
        elif b.get('speaker'):   # a character's line: their own voice (story['speakers'][name][lang] = voice, rate, pitch)
            sv, sr, sp = story['speakers'][b['speaker']][lang]
            marks = await speak(text, sv, sr, mp3, pitch=sp)
        else:
            marks = await speak(text, voice, rate, mp3)
        beats.append({'shot': b['shot'], 'mp3': str(mp3), 'dur': dur(mp3), 'gap': b.get('gap'), 'monster': bool(b.get('monster')), 'speaker': b.get('speaker'), 'words': align(words, marks)})
        print(f'{lang} beat {i}: {beats[-1]["dur"]:.2f}s  {text}')
    (d / 'timing.json').write_text(json.dumps(beats, ensure_ascii=False, indent=1), encoding='utf-8')

if __name__ == '__main__':
    asyncio.run(main(*sys.argv[1:4]))
