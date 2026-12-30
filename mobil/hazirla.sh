#!/bin/bash
# bash mobil/hazirla.sh          siteyi üretir, telefon projelerine kopyalar
# bash mobil/hazirla.sh magaza   aynısı + mağazaya engel bir eksik varsa durur
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm ci
npx esbuild kopru.js --bundle --minify --format=iife --outfile=../yerel.js --log-level=warning
(cd .. && python3 kaynak/build.py && python3 tema/uygula.py)
if [ "$1" = magaza ]; then python3 - <<'P'
import json,sys
m=json.load(open('../kaynak/magaza.json',encoding='utf-8'));e=[k for k in('url','key','web','sahip','eposta') if not m[k].strip()]
if e:sys.exit('kaynak/magaza.json içinde boş alan var: '+', '.join(e))
if not m['url'].startswith('https://') or not m['web'].startswith('https://'):sys.exit('url ve web https:// ile başlamalı')
P
fi
rm -rf www && mkdir www
cp -r ../app.html ../*.js ../icon-*.png ../apple-touch-icon.png ../yasal www/
cp www/app.html www/index.html
npx cap sync
