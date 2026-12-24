#!/bin/bash
cd "$(dirname "$0")"
{ cat <<'H'
<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#000000">
<title>CORPUS</title>
<style>
H
cat part-style.css; cat <<'H'
</style>
</head>
<body>
<div id="app"><nav id="nav" aria-label="Bölümler"><button class="mini" id="mini" aria-label="Derse dön"></button></nav><main id="main"></main></div>
<div id="seans" hidden></div><div id="sonuc" hidden></div><dialog id="dlg"></dialog><div id="bil" role="status"></div>
<script type="module">

H
cat part-data.js part-app.js; echo '</script></body></html>'; } > index.html
