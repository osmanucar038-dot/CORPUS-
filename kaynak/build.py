"""Kaynaktan siteyi üretir: python3 kaynak/build.py. Sonra tema/uygula.py şart; ikisini kaynak/yayinla.sh yapar."""
import json,re,pathlib,shutil
K=pathlib.Path(__file__).resolve().parent;R=K.parent
src=open(K/'corpus.html',encoding='utf-8').read()
for im,ad in (('/*ELLE_CSS*/','elle.css'),('/*ELLE_JS*/','elle.js'),('/*IB_JS*/','ib.js'),('/*KOC_JS*/','koc.js'),('/*CALIS_JS*/','calis.js')):
    assert src.count(im)==1,im
    src=src.replace(im,(K/ad).read_text(encoding='utf-8'))
head='''<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Solo">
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
#authGate{overflow:auto;padding:24px 0}#authGate fieldset{border:0;padding:0;margin:0;display:grid;gap:4px}#authGate legend{padding:0;margin-bottom:4px;font-weight:700}#authGate label{display:flex;gap:12px;align-items:center;min-height:44px;font-size:16px;line-height:1.35}#authGate label[hidden]{display:none}#authGate label input{width:22px;height:22px;padding:0;margin:0;flex:none}
#authGate .agK{font-size:14px;line-height:1.5}#authGate .agR{background:none;color:#4da3ff;padding:10px}#authGate button.agL{background:none;border:0;padding:12px 4px;margin:-12px 0;font-size:14px;font-weight:600;color:#4da3ff}
#metin{position:fixed;inset:0;z-index:10000;background:#000;color:#f5f5f7;overflow:auto;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}#metin .mt{max-width:680px;margin:0 auto;padding:16px 20px 64px;font:17px/1.6 -apple-system,system-ui,sans-serif}#metin .mt>button{position:sticky;top:12px;float:right;min-height:44px;padding:0 18px;border-radius:22px;border:0;background:#0a84ff;color:#fff;font:600 16px system-ui}#metin h1{line-height:1.2;clear:none}#metin h2{margin-top:2em;font-size:20px}#metin a{color:#4da3ff}
</style>
<script src="supabase.js"></script>
<script src="ayar.js"></script>
<script src="ornek.js"></script>
<script src="yerel.js"></script>
<script src="karne.js"></script>
<script src="rehber.js"></script>
<script src="shim.js"></script>'''
src=src.replace('<meta name="viewport" content="width=device-width,initial-scale=1">',head,1)
assert 'shim.js' in src
src=re.sub(r'<meta name="claude:search"[^>]*>','',src)
V=str(int(__import__('time').time()))
for ad in ('supabase','ayar','ornek','yerel','karne','rehber','shim'):src=src.replace(f'src="{ad}.js"',f'src="{ad}.js?v={V}"')
open(R/'app.html','w',encoding='utf-8').write(src)
head2=head.split('<style>')[0]
open(R/'index.html','w',encoding='utf-8').write('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>CORPUS Solo</title>'+head2+'<style>html,body{background:#050b18}</style><script>location.replace("app.html?v="+Date.now()+location.search.replace("?","&")+location.hash)</script></head><body></body></html>')
json.dump({"name":"CORPUS Solo","short_name":"Solo","start_url":"./","scope":"./","display":"standalone","background_color":"#050b18","theme_color":"#050b18","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open(R/'manifest.webmanifest','w',encoding='utf-8'))
print("ok")

M=json.loads((K/'magaza.json').read_text(encoding='utf-8'))
assert not M['key'] or M['key'].startswith('sb_publishable_'),'Buraya yalnız publishable anahtar yazılır'
(R/'ayar.js').write_text('window.SOLO_AYAR='+json.dumps({k:M[k] for k in('url','key','web','surum','eposta')},ensure_ascii=False)+';\n',encoding='utf-8')
for a in ('shim.js','ornek.js','karne.js','rehber.js','sw.js'):shutil.copy(K/a,R/a)
if not (R/'yerel.js').exists():(R/'yerel.js').write_text('',encoding='utf-8')
# yasal metinler
import html
(R/'yasal').mkdir(exist_ok=True)
for f in sorted((K/'yasal').glob('*.html')):
    t=f.read_text(encoding='utf-8')
    for k,v in(('SAHIP',M['sahip'] or '[AD SOYAD YA DA ŞİRKET]'),('EPOSTA',M['eposta'] or '[İLETİŞİM E-POSTASI]'),('TARIH',M['tarih']),('SURUM',M['surum'])):t=t.replace('{{'+k+'}}',html.escape(v))
    b=re.search(r'<h1>(.*?)</h1>',t).group(1)
    (R/'yasal'/f.name).write_text('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+b+' · CORPUS Solo</title><style>body{margin:0;background:#000;color:#f5f5f7;font:17px/1.6 -apple-system,system-ui,sans-serif}main{max-width:680px;margin:0 auto;padding:32px 20px 64px}h1{line-height:1.2}h2{margin-top:2em;font-size:20px}a{color:#4da3ff}li{margin:.4em 0}</style></head><body><main>'+t+'</main></body></html>',encoding='utf-8')
# yapay zekâ bağlantısı kurulum sayfası
js=(K/'baglan.js').read_text(encoding='utf-8').replace('@@URL@@',M['url']).replace('@@KEY@@',M['key'])
(R/'kur.html').write_text((K/'kur.html').read_text(encoding='utf-8').replace('@@SQL@@',html.escape((K/'yz-baglanti.sql').read_text(encoding='utf-8'))).replace('@@JS@@',html.escape(js)),encoding='utf-8')

# dışarıya link olarak atılan rehber: rehber.html#konu
(R/'rehber.html').write_text('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>CORPUS Solo rehberi</title><meta name="description" content="Ana ekrana ekleme, yapay zekâ bağlama ve günlük kullanım."><link rel="icon" type="image/png" href="icon-192.png"><style>body{margin:0;background:#000;color:#f5f5f7;font:17px/1.5 -apple-system,system-ui,sans-serif}header,main{max-width:680px;margin:0 auto;padding:16px 20px}header{display:flex;align-items:center;gap:12px;padding-top:max(16px,env(safe-area-inset-top))}header img{width:40px;height:40px;border-radius:10px}header b{flex:1;font-size:18px;white-space:nowrap}header a{display:grid;place-items:center;min-height:44px;padding:0 18px;border-radius:22px;background:#0a84ff;color:#fff;font-weight:600;text-decoration:none}main{padding-bottom:64px}</style><script src="ayar.js?v='+V+'"></script><script src="rehber.js?v='+V+'"></script></head><body><header><img src="icon-192.png" alt=""><b>CORPUS Solo</b><a href="./">Uygulamayı aç</a></header><main id="m"></main><script>const c=()=>{rehberCiz(document.getElementById("m"),location.hash.slice(1),k=>{location.hash=k;scrollTo(0,0)},new URLSearchParams(location.search).has("ib"))};addEventListener("hashchange",c);c()</script></body></html>',encoding='utf-8')
