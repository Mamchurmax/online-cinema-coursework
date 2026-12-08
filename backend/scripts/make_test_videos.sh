#!/usr/bin/env bash
# Quick stand-ins for the four demo films: a one-minute test picture with the film's
# name and a running clock, transcoded to HLS like real videos (360p / 720p / 1080p),
# plus the pre-roll ad. Takes a minute or two instead of downloading 2.8 GB.
#
# Usage:  docker compose run --rm backend bash scripts/make_test_videos.sh [SECONDS]
# Then:   docker compose exec backend python -m scripts.register_videos
#
# Folders that already hold a stream (e.g. the real films) are left alone.
# For the real films use scripts/fetch_blender_movies.py instead.
set -euo pipefail

seconds="${1:-60}"
hls_root="${MEDIA_ROOT:-/media}/hls"
font=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
here="$(dirname "$0")"

# folder under media/hls -> caption on the picture (folders match scripts/register_videos.py)
films=(
  "big-buck-bunny|Big Buck Bunny"
  "sintel|Sintel"
  "tears-of-steel|Tears of Steel"
  "elephants-dream|Elephants Dream"
)

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

for film in "${films[@]}"; do
  dir="${film%%|*}"
  caption="${film#*|}"
  if [[ -f "$hls_root/$dir/master.m3u8" ]]; then
    echo "skip $dir: a stream is already there"
    continue
  fi

  echo "making $dir (${seconds}s test video)"
  ffmpeg -hide_banner -loglevel warning -y \
    -f lavfi -i "testsrc2=size=1920x1080:rate=24:duration=${seconds}" \
    -f lavfi -i "sine=frequency=330:sample_rate=48000:duration=${seconds}" \
    -filter_complex "[0:v]drawbox=x=0:y=ih/2-110:w=iw:h=220:color=black@0.6:t=fill,\
drawtext=fontfile=${font}:text='${caption}':fontsize=96:fontcolor=white:x=(w-tw)/2:y=h/2-90,\
drawtext=fontfile=${font}:text='Тестове відео  %{eif\\:t\\:d} с':fontsize=48:fontcolor=white@0.85:x=(w-tw)/2:y=h/2+30[v];\
[1:a]volume=0.05[a]" \
    -map "[v]" -map "[a]" -c:v libx264 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 96k \
    "$tmp/$dir.mp4"
  "$here/transcode.sh" "$tmp/$dir.mp4" "$hls_root/$dir"
done

if [[ -f "$hls_root/ads/demo/master.m3u8" ]]; then
  echo "skip ad: already there"
else
  "$here/make_ad.sh" "$hls_root/ads/demo"
fi

echo "Done. Now attach the streams: docker compose exec backend python -m scripts.register_videos"
