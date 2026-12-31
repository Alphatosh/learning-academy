#!/bin/bash
# From the film's folder: bash ../shared/render.sh ../../<id>/film.mp4   (24 pictures a second, four at a time, joined with mix.wav)
set -e; N=$(node -e 'eval(require("fs").readFileSync("timeline.js","utf8").replace("const TL","globalThis.TL"));console.log(Math.round(TL.dur*24))')
D=$(mktemp -d); for i in 0 1 2 3; do FPS=24 node ../shared/render.js . frames $((N*i/4)) $((N*(i+1)/4)) "$D" & done; wait
ffmpeg -y -loglevel error -framerate 24 -i "$D/%05d.jpg" -i mix.wav -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -af "loudnorm=I=-18:TP=-2:LRA=11" -ar 48000 -c:a aac -b:a 128k -movflags +faststart -shortest "$1"
rm -r "$D"
