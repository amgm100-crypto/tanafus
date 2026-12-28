S=${1:-/home/claude/stage}; [ -n "$1" ] || { rm -rf $S; cp -r /home/claude/tanafus/docs $S; }
sed -e 's#https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js#three-0.160.0.min.js#' -e 's#<html lang="ar" dir="rtl"><head><meta charset="utf-8">#&<script>if(self===top)location.replace("../\#about-sm")</script><link rel="icon" href="../app-icon.svg">#' index.html | sed 's/houses,ground:groundAt,scr:x=>eval(x),setCount/setCount/' > $S/samid/index.html
patch -s $S/samid/index.html other.patch && rm -f $S/samid/index.html.orig
rm -f $S/samid/as/t[0-5]*.webp $S/samid/as/shrub.webp
for f in as/m*.webp as/n*.webp as/p*.webp as/props.* as/light.bin as/sky*.webp as/lm.webp as/flora.webp; do cp $f $S/samid/as/; done
sed 's/^/  /' > $S/samid/as/CREDITS.txt <<'C'
Scanned models, textures and sky HDRI: Poly Haven (polyhaven.com), CC0.
Characters: Microsoft Rocketbox, MIT (ROCKETBOX-LICENSE.txt).
C
