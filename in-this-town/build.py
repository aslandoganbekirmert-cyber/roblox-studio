#!/usr/bin/env python3
"""In this town: story.json -> one mp4 per language (scene.js on top of the roblox style kit, Edge TTS voice).

    python3 build.py story-01.json en            # full render  -> out/<title>-en.mp4
    python3 build.py story-01.json tr --snap 1,5  # quick PNGs
Run tts.py first for each language.
"""
import json, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILLS = HERE.parent / 'repo' / 'claude-animation-skills'
KIT = SKILLS / 'kit'
sys.path.insert(0, str(KIT))
import anim  # noqa: E402

GAP, HOLD = .1, 1.1
FONT_EXT = KIT / 'node_modules' / '@fontsource' / 'montserrat' / 'files' / 'montserrat-latin-ext-800-normal.woff2'

def timeline(beats):
    t, out_b, out_w = 0.0, [], []
    for i, b in enumerate(beats):
        t0, last = t, i == len(beats) - 1
        hits = [w for w in b['words'] if w['hit']]
        hit = t0 + (hits[0]['t0'] if hits else .3)
        spoken = max(b['words'][-1]['t1'] + .14, 1.15) if b['words'] else b['dur']   # Edge leaves ~0.7 s of silence at the end of each clip
        t1 = t0 + spoken + (b.get('gap') or (HOLD if last else GAP))
        out_b.append({'shot': b['shot'], 't0': round(t0, 3), 't1': round(t1, 3), 'hit': round(hit, 3), 'mp3': b['mp3']})
        out_w += [{'w': w['w'], 'hot': w['hot'], 'b': i, 't0': round(t0 + w['t0'], 3), 't1': round(t0 + w['t1'], 3)} for w in b['words']]
        t = t1
    return out_b, out_w, t

def template(work_html, scene_file):
    kit = (SKILLS / 'skills' / 'roblox' / 'template.html').read_text(encoding='utf-8').splitlines()
    cut = next(i for i, l in enumerate(kit) if l.startswith('// #  SCENE')) - 1
    html = '\n'.join(kit[:cut]) + '\n' + (HERE / 'sets.js').read_text(encoding='utf-8') + '\n' + '\n'.join((HERE / f).read_text(encoding='utf-8') for f in ([scene_file] if isinstance(scene_file, str) else scene_file)) + '\n</script>\n</div>\n</body></html>\n'
    face = "@font-face{font-family:'Montserrat';font-weight:800;src:url(fonts/montserrat-latin-ext-800-normal.woff2) format('woff2');unicode-range:U+0100-024F,U+0130-0131,U+015E-015F,U+011E-011F}\n"
    html = html.replace('<style>\n', '<style>\n' + face, 1)
    work_html.write_text(html, encoding='utf-8')

SFX = {   # synthesized, so there is nothing to license
    'pop': ("aevalsrc='0.6*sin(2*PI*(700-2600*t)*t)*exp(-22*t)':s=48000:d=0.25", 0),
    'sting': ("aevalsrc='0.22*(sin(2*PI*196*t)+sin(2*PI*207.6*t)+sin(2*PI*277.2*t)+sin(2*PI*392*t*(1+0.02*sin(9*t))))*exp(-1.6*t)*min(1,t*40)':s=48000:d=2.6", -.04),
}
BED = {'drone': "aevalsrc='0.05*sin(2*PI*55*t)+0.035*sin(2*PI*82.6*t+sin(0.7*t))+0.02*sin(2*PI*110.3*t)*(0.6+0.4*sin(0.4*t))':s=48000:d={dur}"}

def mix_horror(beats, words, dur, out, story=None):
    """voice on top, synthesized bed ducked under it, loudness -14 LUFS, hard silence after the cut."""
    import horror_audio
    bed = out.with_suffix('.bed.wav')
    cut = horror_audio.ref(story['cut'], beats, words) if story and story.get('cut') else None
    if story and story.get('cues'): horror_audio.cue_bed(story['cues'], beats, words, dur, bed, cut)
    else: horror_audio.horror_bed(beats, words, dur, bed)
    ins, flt = [], []
    for i, b in enumerate(beats):
        ins += ['-i', b['mp3']]; ms = int(b['t0'] * 1000); flt.append(f'[{i}:a]aresample=48000,adelay={ms}|{ms}[v{i}]')
    n = len(beats); ins += ['-i', str(bed)]; end = cut if cut else beats[-1]['hit'] + .9
    flt.append(''.join(f'[v{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,asplit[vo][sc]')
    flt.append(f'[{n}:a]aresample=48000[bd0];[bd0][sc]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=350[bd]')
    flt.append(f"[vo][bd]amix=inputs=2:normalize=0,volume=enable='gte(t,{end:.3f})':volume=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad,atrim=0:{dur:.3f}[a]")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(flt), '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', str(out)], check=True)

def mix_audio(beats, story, dur, out, words=None):
    if story.get('audio') == 'horror': return mix_horror(beats, words, dur, out, story)
    ins, flt, tags = [], [], []
    for i, b in enumerate(beats):
        ins += ['-i', b['mp3']]; ms = int(b['t0'] * 1000); flt.append(f'[{i}:a]aresample=48000,adelay={ms}|{ms}[v{i}]'); tags.append(f'[v{i}]')
    for k, (shot, kind) in enumerate(story.get('sfx', [])):
        b = next(x for x in beats if x['shot'] == shot); src, off = SFX[kind]; ms = max(0, int((b['hit'] + off) * 1000))
        flt.append(f'{src},adelay={ms}|{ms}[s{k}]'); tags.append(f'[s{k}]')
    if story.get('bed'):
        flt.append(BED[story['bed']].format(dur=f'{dur:.3f}') + f",afade=t=in:d=1.5,afade=t=out:st={dur - 1.2:.3f}:d=1.2[bed]"); tags.append('[bed]')
    flt.append(''.join(tags) + f'amix=inputs={len(tags)}:normalize=0,alimiter=limit=0.9,apad,atrim=0:{dur:.3f}[a]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(flt), '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', str(out)], check=True)

def main():
    a = sys.argv[1:]
    story_p, lang = Path(a[0]).resolve(), a[1]
    snap = [float(x) for x in a[a.index('--snap') + 1].split(',')] if '--snap' in a else None
    story = json.loads(story_p.read_text(encoding='utf-8'))
    timing = json.loads((HERE / 'build' / story['title'] / lang / 'timing.json').read_text(encoding='utf-8'))
    beats, words, dur = timeline(timing)
    spec = {'beats': [{k: v for k, v in b.items() if k != 'mp3'} for b in beats], 'words': words, 'title': story['titles'][lang]}
    import horror_audio
    if story.get('part'): spec['part'] = story['part'][lang]
    if story.get('end'): spec['end'] = story['end'][lang]
    if story.get('cut'): spec['cut'] = round(horror_audio.ref(story['cut'], beats, words), 3)
    name = f"{story['title']}-{lang}"
    work = HERE / '.work' / name
    tpl = HERE / 'build' / f'{name}.template.html'
    template(tpl, story['scene'])
    anim.check_setup(True)
    anim.prepare(tpl, spec, dur, work, three=True)
    anim.link(FONT_EXT, work / 'fonts' / FONT_EXT.name)
    out_dir = HERE / 'out'; out_dir.mkdir(exist_ok=True)
    if '--audio' in a:
        mix_audio(beats, story, dur, HERE / 'build' / f'{name}.m4a', words); print('audio ok'); return
    if snap:
        anim.snapshots(work, snap, HERE / 'build' / f'{name}.snaps'); return
    silent = HERE / 'build' / f'{name}.silent.mp4'
    anim.render(work, silent)
    audio = HERE / 'build' / f'{name}.m4a'
    mix_audio(beats, story, dur, audio, words)
    out = out_dir / f'{name}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(silent), '-i', str(audio), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest', str(out)], check=True)
    anim.sheet(out, out.with_suffix('.sheet.jpg'), 8)
    print(f'done: {out}  ({dur:.1f}s)')

if __name__ == '__main__':
    main()
