#!/usr/bin/env bash
# outils/statuettes/tour.sh boulet : recalcule l'image fixe, la planche de 24 angles et les deux animations (ffmpeg requis).
set -euo pipefail
cd "$(dirname "$0")/../.."
name=$1; out=public/statuettes; ffmpeg=${FFMPEG:-ffmpeg}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

node outils/statuettes/rendu.mjs "$name" 1600 "$out/$name.webp"
# 144 angles, en 6 planches de 24 pour rester sous la taille maximale d'un canvas.
for k in 0 1 2 3 4 5; do
  angles=$(node -p "Array.from({ length: 24 }, (_, j) => (-(($k + 6 * j) * Math.PI) / 72).toFixed(5)).join()")
  node outils/statuettes/rendu.mjs "$name" 800 "$tmp/$k.webp" "$angles"
  "$ffmpeg" -loglevel error -i "$tmp/$k.webp" -vf "format=rgba,untile=24x1" -fps_mode passthrough -start_number 0 "$tmp/$k-%d.png"
  for j in $(seq 0 23); do mv "$tmp/$k-$j.png" "$tmp/f$(printf %03d $((k + 6 * j))).png"; done
done
"$ffmpeg" -loglevel error -y -i "$tmp/0.webp" -vf "scale=6720:700" -quality 88 "$out/$name-tour.webp"
"$ffmpeg" -loglevel error -y -framerate 24 -i "$tmp/f%03d.png" -c:v libwebp_anim -quality 80 -loop 0 "$out/$name-anim.webp"
"$ffmpeg" -loglevel error -y -framerate 24 -i "$tmp/f%03d.png" -vf "fps=12,scale=192:480" -c:v libwebp_anim -quality 72 -loop 0 "$out/$name-anim-petit.webp"
ls -la "$out/$name"*
