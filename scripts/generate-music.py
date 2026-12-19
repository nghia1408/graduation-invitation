"""Render an original, gentle C-major arpeggio loop. No third-party audio assets."""
from pathlib import Path
import math
import wave
from array import array

RATE = 22050
DURATION = 32
samples = [0.0] * (RATE * DURATION)
chords = [(48, 55, 60, 64), (45, 52, 57, 60), (41, 48, 53, 57), (43, 50, 55, 59)]
for bar in range(8):
    chord = chords[bar % 4]
    for beat, step in enumerate([0, 1, 2, 3, 2, 1, 3, 2]):
        start = int((bar * 4 + beat * .5) * RATE)
        frequency = 440 * 2 ** ((chord[step] + 12 - 69) / 12)
        for offset in range(int(2.5 * RATE)):
            index = start + offset
            if index >= len(samples): break
            t = offset / RATE
            envelope = min(t / .025, 1) * math.exp(-t * 2.2)
            tone = math.sin(2 * math.pi * frequency * t) + .18 * math.sin(4 * math.pi * frequency * t) + .06 * math.sin(6 * math.pi * frequency * t)
            samples[index] += tone * envelope * .18
pcm = array('h')
for i, sample in enumerate(samples):
    fade = min(1, i / (RATE * .25), (len(samples) - i) / (RATE * 1.5))
    pcm.append(int(max(-1, min(1, sample * fade)) * 32767))
path = Path(__file__).resolve().parents[1] / 'public/music/a-new-chapter.wav'
with wave.open(str(path), 'w') as output:
    output.setnchannels(1)
    output.setsampwidth(2)
    output.setframerate(RATE)
    output.writeframes(pcm.tobytes())
print(f'Created {path.name}: {DURATION}s original instrumental loop')
