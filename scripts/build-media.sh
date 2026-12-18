#!/usr/bin/env bash
# VİLLORA medya hattı — ffmpeg ile (ücretsiz). Proje kökünden çalıştır: bash scripts/build-media.sh
# Üretir:
#   public/media/<id>/d/NNN.webp   masaüstü kaydırma kareleri
#   public/media/<id>/m/NNN.webp   mobil kaydırma kareleri
#   public/media/<id>/poster.webp  ilk kare (yükleme yedeği)
#   public/media/<id>/clip.mp4     sessiz, sıkıştırılmış yedek video
#   src/assets/stills/<id>-NN.png  galeri/OG için kayıpsız kaynak kareler (Astro AVIF/WebP'ye çevirir)
set -euo pipefail
cd "$(dirname "$0")/.."

SRC=videos
OUT=public/media
STILLS=src/assets/stills
mkdir -p "$STILLS"

# id | kaynak | kırpma filtresi | masaüstü genişlik | masaüstü kare | mobil genişlik | mobil kare | galeri saniyeleri
JOBS=(
  "coast-exterior|villa-white-exterior.mp4|null|1280|120|960|60|0.4 3.2 5.6 7.6 9.6"
  "coast-interior|villa-dark-exterior.mp4|null|1280|120|960|60|0.4 2.8 5.2 7.4 9.6"
  "mountain-exterior|villa-black2-exterior.mp4|crop=1904:880:2:100|1904|120|1080|60|0.6 3.0 5.4 7.8 9.6 11.6"
)

for job in "${JOBS[@]}"; do
  IFS='|' read -r id src crop dw dn mw mn secs <<<"$job"
  in="$SRC/$src"
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$in")
  dfps=$(awk -v n="$dn" -v d="$dur" 'BEGIN{printf "%.4f", n/d}')
  mfps=$(awk -v n="$mn" -v d="$dur" 'BEGIN{printf "%.4f", n/d}')
  echo "== $id ($dur s) masaüstü ${dn} kare, mobil ${mn} kare"
  rm -rf "$OUT/$id"; mkdir -p "$OUT/$id/d" "$OUT/$id/m"

  ffmpeg -v error -y -i "$in" -an -vf "$crop,fps=$dfps,scale=$dw:-2:flags=lanczos" \
    -frames:v "$dn" -c:v libwebp -quality 88 -compression_level 6 "$OUT/$id/d/%03d.webp"
  ffmpeg -v error -y -i "$in" -an -vf "$crop,fps=$mfps,scale=$mw:-2:flags=lanczos" \
    -frames:v "$mn" -c:v libwebp -quality 82 -compression_level 6 "$OUT/$id/m/%03d.webp"
  cp "$OUT/$id/d/001.webp" "$OUT/$id/poster.webp"

  # Sessiz, web için optimize yedek video (sesi kaldırılmış, faststart)
  ffmpeg -v error -y -i "$in" -an -vf "$crop,scale=1280:-2:flags=lanczos" \
    -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart "$OUT/$id/clip.mp4"

  # Galeri kaynakları: kaynağın kendi çözünürlüğünde (black2 → 1904×880, diğerleri 1280×720), kayıpsız
  i=1
  for s in $secs; do
    ffmpeg -v error -y -ss "$s" -i "$in" -an -vf "$crop" -frames:v 1 "$STILLS/$id-$(printf %02d $i).png"
    i=$((i+1))
  done
done

echo "== boyutlar"
du -sh "$OUT"/*/d "$OUT"/*/m "$OUT"/*/clip.mp4

# Open Graph görselleri (1200×630)
mkdir -p public/og
og() { ffmpeg -v error -y -i "$STILLS/$1.png" -vf "scale=1200:630:force_original_aspect_ratio=increase:flags=lanczos,crop=1200:630" -q:v 3 "public/og/$2.jpg"; }
og coast-exterior-01 villora
og coast-exterior-03 villa-aster
og mountain-exterior-04 villa-corvo
