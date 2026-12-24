#!/bin/sh
# parts/ -> index.html
cd "$(dirname "$0")"
{ cat <<'H'
<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><title>CORPUS</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#000000">
<style>
H
cat parts/style.css; echo '</style></head><body><div id="app"><nav id="nav" aria-label="Bölümler"></nav><main id="main"></main></div><dialog id="lev"></dialog><div id="toast" role="status"></div><script>'
cat parts/data.js parts/core.js parts/views.js parts/fetih.js; echo '</script></body></html>'; } > index.html
