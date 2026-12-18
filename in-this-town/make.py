#!/usr/bin/env python3
"""New engine (blockrig + Remotion) for "In this town" stories.

    python3 make.py story-06.json tr spec     # timeline -> ice-cream/src/generated/<title>-<lang>.json
    python3 make.py story-06.json tr audio    # voice + horror bed mix -> build/<title>-<lang>.m4a
    python3 make.py story-06.json tr mux      # out/<title>-<lang>.silent.mp4 + m4a -> out/<title>-<lang>.mp4
Run tts.py first. The Remotion composition is "Missing" in vendor/blockrig/examples/ice-cream (props: { lang }).
"""
import json, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import horror_audio
from build import timeline, mix_audio

PROJ = HERE.parent / 'vendor' / 'blockrig' / 'examples' / 'ice-cream'

def load(story_p, lang):
    story = json.loads(Path(story_p).read_text(encoding='utf-8'))
    timing = json.loads((HERE / 'build' / story['title'] / lang / 'timing.json').read_text(encoding='utf-8'))
    beats, words, dur = timeline(timing)
    cut = horror_audio.ref(story['cut'], beats, words) if story.get('cut') else dur
    return story, beats, words, max(dur, cut)

def main():
    story_p, lang, what = sys.argv[1:4]
    story, beats, words, dur = load(story_p, lang)
    name = f"{story['title']}-{lang}"
    if what == 'spec':
        spec = {'lang': lang, 'title': story['titles'][lang], 'dur': round(dur, 3), 'beats': [{k: v for k, v in b.items() if k != 'mp3'} for b in beats], 'words': words}
        out = PROJ / 'src' / 'generated' / f"{name}.json"; out.write_text(json.dumps(spec, ensure_ascii=False), encoding='utf-8')
        print(f'{out.name}: {dur:.1f}s, {len(beats)} beats'); print(' '.join(f"{b['shot']}@{b['t0']:.1f}" for b in beats))
    elif what == 'audio':
        mix_audio(beats, story, dur, HERE / 'build' / f'{name}.m4a', words); print('audio ok')
    elif what == 'mux':
        silent, audio, out = HERE / 'out' / f'{name}.silent.mp4', HERE / 'build' / f'{name}.m4a', HERE / 'out' / f'{name}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(silent), '-i', str(audio), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest', str(out)], check=True)
        print('done', out)

if __name__ == '__main__':
    main()
