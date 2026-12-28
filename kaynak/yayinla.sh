#!/bin/bash
# bash kaynak/yayinla.sh          siteyi üretir, temayı uygular (göndermez)
# bash kaynak/yayinla.sh "mesaj"  aynısı + solo dalına gönderir. main'e asla göndermez.
set -e
cd "$(dirname "$0")/.."
[ -n "$1" ] && git pull -q --rebase --autostash origin solo
python3 kaynak/build.py
python3 tema/uygula.py
grep -q 'id="tema"' app.html
[ -z "$1" ] && { git status -s; exit 0; }
git add -A && git commit -qm "$1" && git push -q origin HEAD:solo && git log --oneline -1
