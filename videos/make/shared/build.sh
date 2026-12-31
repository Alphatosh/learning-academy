#!/bin/bash
# From the film's folder: bash ../shared/build.sh   (measures the recordings, lays them out with the music, then checks every pause)
set -e
python3 - <<'P'
import sys,os,json,scipy.io.wavfile as W
sys.path[:0]=[os.getcwd()]
import film
json.dump({i:[len(W.read(f'p_{i}_{n}.wav')[1])/24000 for n in range(len(ps))] for i,_,_,ps in film.LINES},open('pieces.json','w'))
P
python3 ../shared/sound.py && python3 ../shared/pauses.py
