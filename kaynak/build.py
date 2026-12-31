"""Kaynaktan siteyi üretir: python3 kaynak/build.py. Sonra tema/uygula.py şart; ikisini kaynak/yayinla.sh yapar."""
import json,re,pathlib,shutil
K=pathlib.Path(__file__).resolve().parent;R=K.parent
src=open(K/'corpus.html',encoding='utf-8').read()
head='''<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="CORPUS">
<meta name="theme-color" content="#050b18">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" type="image/png" href="icon-192.png">
<style>
html,body{background:#050b18}
body{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}
#authGate{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,#12305a,#050b18);font-family:"Space Grotesk",Manrope,system-ui,sans-serif}
#authGate form{width:min(340px,88vw);display:grid;gap:12px;color:#e6efff}
#authGate .agLogo{display:flex;align-items:center;gap:12px;justify-content:center;margin-bottom:8px}
#authGate .agLogo img{width:56px;height:56px;border-radius:14px}#authGate .agLogo b{font-size:28px;letter-spacing:.04em}
#authGate p{margin:0;text-align:center;color:#9fb4d0;min-height:1.4em}
#authGate input{font:inherit;font-size:17px;padding:14px;border-radius:12px;border:1px solid #22d3ee55;background:#0b1424;color:#e6efff}
#authGate button{font:inherit;font-size:17px;font-weight:700;padding:14px;border-radius:12px;border:0;cursor:pointer}
#agIn{background:#22d3ee;color:#04121c}#agUp{background:transparent;color:#9fb4d0;border:1px solid #ffffff22!important}
</style>
<script src="supabase.js"></script>
<script src="karne.js"></script>
<script src="shim.js"></script>'''
src=src.replace('<meta name="viewport" content="width=device-width,initial-scale=1">',head,1)
assert 'shim.js' in src
src=re.sub(r'<meta name="claude:search"[^>]*>','',src)
V=str(int(__import__('time').time()))
src=src.replace('src="supabase.js"','src="supabase.js?v='+V+'"').replace('src="shim.js"','src="shim.js?v='+V+'"').replace('src="karne.js"','src="karne.js?v='+V+'"')
open(R/'app.html','w',encoding='utf-8').write(src)
head2=head.split('<style>')[0]
open(R/'index.html','w',encoding='utf-8').write('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>CORPUS</title>'+head2+'<style>html,body{background:#050b18}</style><script>location.replace("app.html?v="+Date.now()+location.hash)</script></head><body></body></html>')
json.dump({"name":"CORPUS","short_name":"CORPUS","start_url":"./","scope":"./","display":"standalone","background_color":"#050b18","theme_color":"#050b18","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open(R/'manifest.webmanifest','w',encoding='utf-8'))
print("ok")

# yeni tasarım reddedildi (21 Ara); açık kalan sayfa eskiye yönlensin
open(R/'yeni.html','w',encoding='utf-8').write('<!DOCTYPE html><meta charset="utf-8"><script>try{localStorage.removeItem("corpus-ui")}catch(e){}location.replace("app.html?v="+Date.now())</script>')
for a in ('shim.js','karne.js'):shutil.copy(K/a,R/a)
