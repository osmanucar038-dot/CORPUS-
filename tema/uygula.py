"""Apple Koyu görünümünü üretilmiş siteye ekler. Yeni app.html üretildikten sonra her seferinde çalıştır:
    python3 tema/uygula.py            (repo kökünde)
Kaynakları tema/apple.css ve tema/apple.js. İkinci kez çalıştırmak zarar vermez."""
import json, re, pathlib, shutil
KOK = pathlib.Path(__file__).resolve().parent.parent
css = (KOK/"tema/apple.css").read_text()+(KOK/"tema/canli.css").read_text(); js = (KOK/"tema/apple.js").read_text()+(KOK/"tema/canli.js").read_text().replace("/*CANLI2*/", (KOK/"tema/canli2.js").read_text()).replace("/*CANLI3*/", (KOK/"tema/canli3.js").read_text())
p = KOK/"app.html"; s = p.read_text()

# Görünüm seçicisi, "Daha" ekranı yeniden çizilirken siliniyordu; çizimden önce başlığa geri alınır
SECICI = '{const k=$("skin");if(k&&k.closest("main")){k.hidden=true;document.querySelector("header .bar").appendChild(k)}}'

# önceki uygulamayı sök
s = re.sub(r'<style id="tema">.*?</style>\n', '', s, flags=re.S)
s = re.sub(r'/\* TEMA BAŞ \*/.*?/\* TEMA SON \*/\n', '', s, flags=re.S)
TEMALAR = {"orman": "Orman", "okyanus": "Okyanus", "peri": "Peri Tozu", "col": "Çöl", "kar": "Kar", "sakura": "Sakura", "galaksi": "Galaksi", "volkan": "Volkan", "sahne": "Sahne", "sehir": "Şehir", "kapadokya": "Kapadokya", "kahve": "Kahve", "lab": "Laboratuvar", "special": "Osman’ın Speciali"}
SECENEK = '<option value="apple">Apple Koyu</option>'+"".join(f'<option value="{k}">{v}</option>' for k, v in TEMALAR.items())
for x in (SECENEK, 'if(S.view==="panel"&&k2On())k2Panel(m);', 'k2Goc();', SECICI):
    s = s.replace(x, '')

def ekle(eski, yeni):
    global s
    assert s.count(eski) == 1, f"Bulunamadı ya da birden çok: {eski[:60]!r} ({s.count(eski)})"
    s = s.replace(eski, yeni)

ekle('</style>\n<script>new MutationObserver', '</style>\n<style id="tema">\n'+css+'</style>\n<script>new MutationObserver')
ekle('aria-label="Görünüm" hidden></select>', 'aria-label="Görünüm" hidden>'+SECENEK+'</select>')
ekle('fetih:vFetih}[S.view]||vPanel)(m);', 'fetih:vFetih}[S.view]||vPanel)(m);if(S.view==="panel"&&k2On())k2Panel(m);')
ekle('(IBV||{kodla:vKodla,', SECICI+'(IBV||{kodla:vKodla,')
kapat = '$("dlg").addEventListener("close",()=>{if($("dlg").open)return;ED=null;render()});'
ekle(kapat, '/* TEMA BAŞ */\n'+js+'/* TEMA SON */\n'+kapat)
cfg = 'S.cfg={series:[],topicStatus:{},...structuredClone(snap.data())};'
ekle(cfg, cfg+'k2Goc();')
ekle('if(k)document.documentElement.dataset.skin=k;else delete document.documentElement.dataset.skin;$("skin").value=k;try{localStorage.setItem("solo-skin",k)}catch(e){}if(save', 'k=skinAd(k);$("skin").value=k;skinYaz(k);try{localStorage.setItem("solo-skin",k)}catch(e){}if(save')
ekle('const k=S.cfg.skin;if(k)document.documentElement.dataset.skin=k;else delete document.documentElement.dataset.skin;$("skin").value=k;', 'const k=skinAd(S.cfg.skin);$("skin").value=k;skinYaz(k);')
ekle('try{$("skin").value=localStorage.getItem("solo-skin")||""}catch(e){}', '{let k="";try{k=localStorage.getItem("solo-skin")}catch(e){}k=skinAd(k);$("skin").value=k;skinYaz(k)}')
# ilk kare: kayıtlı görünüm yoksa ya da eskiyse koyu Apple ile aç
bas = r'<script>try\{(?:const|let) k=localStorage\.getItem\("solo-skin"\);.*?</script>'
assert len(re.findall(bas, s)) == 1
s = re.sub(bas, lambda m: '<script>try{let k=localStorage.getItem("solo-skin");if(!localStorage.getItem("solo-tema1")){k="apple";localStorage.setItem("solo-skin",k);localStorage.setItem("solo-tema1","1")}const h=document.documentElement;if('+json.dumps(list(TEMALAR), separators=(",", ":"))+'.includes(k)){h.dataset.tema=k}h.dataset.skin="apple"}catch(e){document.documentElement.dataset.skin="apple"}</script>', s)
s = s.replace('html,body{background:#050b18}', 'html,body{background:#000}').replace('<meta name="theme-color" content="#050b18">', '<meta name="theme-color" content="#000000">')
p.write_text(s)
for ad in ("index.html", "manifest.webmanifest"):
    q = KOK/ad; q.write_text(q.read_text().replace("#050b18", "#000000"))
# logo: tema/logo içindekiler; ?v= eski simgenin önbellekten gelmesini önler
LOGO = "s1"
for ad in ("apple-touch-icon.png", "icon-192.png", "icon-512.png"):
    shutil.copyfile(KOK/"tema/logo"/ad, KOK/ad)
    for f in ("app.html", "index.html", "manifest.webmanifest"):
        q = KOK/f; q.write_text(re.sub('"'+re.escape(ad)+r'(\?v=\w+)?"', f'"{ad}?v={LOGO}"', q.read_text()))
print("Apple Koyu eklendi")
