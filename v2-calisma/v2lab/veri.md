# CORPUS 2 — veri

Tarih alanları hep `"YYYY-AA-GG"` (cihazın yerel günü), damgalar ISO. Kaynak: `kaynak/corpus.html`, `kaynak/shim.js`, `kaynak/setup.sql`, `tema/apple.js`.

## 1. Veri sözleşmesi

Tablolar: `docs(coll, id, data jsonb, version int, updated_at)` anahtar `(coll,id)`; `blobs(id, mime, b64, created_at)`; `owner(uid)`. RPC: `claim_owner()` → bool, `corpus_ok()` (RLS). Tetikleyici her UPDATE'te `version+1`, `updated_at=now()` yazar.

- INSERT `version` 1'den başlar. Silinip yeniden açılan belge de 1'dir; o yüzden yazma denetimi `version` **ve** `updated_at` ile yapılır.
- RLS izin vermezse SELECT boş, UPDATE/DELETE 0 satır döner, **hata gelmez**. Yalnız INSERT 42501 verir. Boş yanıt "silinmiş" sayılmadan önce `claim_owner` sorulur.
- DELETE olayında yalnız `coll,id` gelir. Büyük satırda olay gövdesiz gelebilir.

### exams — bir belge bir deneme
Kimlik: branş `br-{series}-{NN}`; genel `{tyt|ayt}-{ad-slug}-{tarih ya da rastgele}`. Kimliği ayrıştırma, `kind`/`series`/`no` oku.

| Alan | Tür | Not |
|---|---|---|
| `id` | metin | satır kimliğinin kopyası; okurken satır kimliği geçerli |
| `kind` | `TYT` `AYT` `BRANS` | branş hep TYT kapsamında sayılır |
| `series` | metin | branşta `config.series[].id`, genelde `""` |
| `publisher` `name` `note` | metin | branşta `name` = `"{no}. Deneme"` |
| `date` | tarih ya da `""` | boş tarihli deneme Fetih'e girmez |
| `no` | sayı | yalnız branş |
| `full` | `true` | atlanan numara için üretilmiş kayıt |
| `ignoreMissCheck` | `true` | Y+B / konu sayısı uyarısını kapatır |
| `scores[]` | `{ders, soru, d, y, b, kayitNet?}` | net kaydedilmez: D − Y/4. `kayitNet` Excel'den kalma, kayıtta düşer |
| `mistakes[]` | aşağıda | **sırası kimliktir** |
| `updatedBy` `updatedAt` | metin | arayüz `"konsol"` yazar |

`mistakes[i]`

| Alan | Değer | Varsayılan |
|---|---|---|
| `ders` `grup` `konu` | metin; konu anahtarı `ders`+`grup` | biri boşsa öbürü yazılır |
| `tip` | `""` `Konu Eksiği` `Konu / Soru Tipi` `DİKKAT HATASI` `BİLİNMEYEN KONU` | genelde `Konu Eksiği`, branşta `""` |
| `durum` | `Yanlış` `Boş` | `Yanlış`; `Yanlış` olmayan her şey boş sayılır |
| `adet` | sayı ≥ 1 | konu toplamında yoksa **0**, Fetih'te yoksa **1** |
| `calisma` | `Tekrar / Çalışma Bekliyor` `Konu Öğrenildi` `Soru Çözümü Yapıldı` | ilki |
| `hk` | `K` `Y` `İ` `O` `Z` | kodsuzsa alan yok (`İ` noktalı büyük) |
| `soruNo` | sayı ya da metin | |
| `img` | blob kimliği | kod listesine yalnız `img` olanlar girer |
| `testler[]` | `{date, d, y, b}` (sayı ya da null) | uzunluğu = fethedilen altıgen |
| `defter` | defter kimliği | doluysa Fetih'te 0 |
- Yeni uygulamanın verdiği kimlik: `tür-ad-tarih-` + 5 harflik sayı izi (`tyt-zeta-2026-12-24-c6wgg`). İki cihazda aynı ad ve tarihle girilen farklı denemeler birbirini ezmesin diye. Full doldurulan branşların kimliği eskisi gibi düzdür.

### log — kimlik = tarih
`date, lines[] (ham satırlar), items[], min (dk|null), soruTop|null, videoTop|null, off, note, soruCalc, dkCalc, enerji? (1–5), updatedBy, updatedAt`

- `items[]`: `{raw, tur, s, d, soru, dk, sure, brans, sonuc, ad?}`. `tur`: `soru branş konu deneme koçluk analiz planlama diğer` (`not` kaydolmaz, `note`'a gider). `s`: `TYT AYT ""`. `d`: `Paragraf Problem Sosyal Geometri Matematik Fizik Kimya Biyoloji Türkçe Coğrafya ""`. `ad` yalnız denemede.
- Günün sorusu: `soruTop` varsa o, yoksa `soruCalc`. Video/koçluk: `videoTop` 0 ya da boşsa `dkCalc`.
- Yalnız enerji girilen gün boş listelerle açılır, `soruCalc`/`dkCalc` olmaz.

### plan — kimlik = tarih
`date, blocks[{id, ders, is, done}], ifthen, updatedAt, auto?`

- Kayıt yoksa bugün ve sonrası için önceki son planın blokları `done:false` gelir. Blok kimlikleri kopyalanır; yalnız gün içinde tektir. İlk tikte eski uygulama belgeyi `auto:true` ile yazar; anlamı yoktur.
- Süre `is` metninin sonundadır: `"Benzerlik s. 40–60 (1 sa)"`.
- Bloktaki `tek:true` yalnız o güne eklenmiş iştir; sonraki günün hazır planına taşınmaz.

### defter — rastgele kimlik
`id, img, soruNo, sinav (TYT|AYT|""), ders, unite, konu, sinif, grup, durum, kaynak, not, hk, created, box (0–4), next (tarih|null), reviews[{date, ok}], done, from?, cozum?, cozumAt?, updatedAt`

- Aralık 1-3-7-21: doğruysa `box+1`, `next = bugün + aralık[box]`; `box` 4 olunca `done:true, next:null`. Yanlışsa `box:0`, yarın.
- `from` = `"denemeKimliği|yanlışSırası"`. Yazılır, hiçbir yerde okunmaz ve satır silinince eskir. Doğru bağ `mistakes[].defter === defter.id`.
- Defterden silmek `mistakes[].defter`'i temizlemez; yanlış Fetih dışında kalır. Yeni uygulamada `defterBagiKaldir`.

### meta/config
- `series[{id, label, publisher, soru, parts[{ders, soru}], fillGaps, mistakeDers?}]`
- `topics{ "TYT|Ders|Grup": {s?, n?, u} }`: `s` = `Biliyorum` `Eksik var` `Çalışıyorum` `Bilmiyorum` `Çalışmıyorum`, `n` not, `u` tarih. İkisi de boşsa anahtar silinir.
- `pending[{text, added}]`, `reminders[{text, at (ISO), done?}]`: eski uygulama **sıra numarasıyla** değiştirir.
- `fetihStart` tarih. `topicStatus{}` eski, kullanılmıyor. `skin`, `temaV` eski görünüm; dokunulmaz.
- Tanınmayan alanlar her yazmada korunur.

### meta/space
`pos{ "TYT"|"AYT"|"star:TYT"|"star:AYT": { düğüm: [x,y] } }, notes[{id, sc, x, y, title, text}], links[{sc, a, b}], updatedAt`. Düğüm: `d:Ders`, `k:Ders|Grup`, `e:deneme`, `s:seri`, `n:not`.

### blobs
| Kimlik | İçerik | Değişir mi |
|---|---|---|
| `b{zaman36}{6}` | JPEG, uzun kenar 1600, kalite .82 | hayır |
| `cz-{defter}-{zaman36}` | kalem çözümü PNG | hayır |
| `czs-{defter}` | çizgiler, `application/json`: `[{c,w,e,p:[[x,y,basınç]]}]`, x ve y genişliğe oranlı | **evet**, üstüne yazılır |

`b64` öneksizdir. Kalem alanı fotoğrafın altında 0,9 × genişlik boşluk içerir (`PEN_EX`).

### Cihazda duran eski anahtarlar (localStorage)
`corpus-skin`, `corpus-tema1`, `corpus-kodseen` (deneme kimlikleri), `corpus-kodgec` (`[{k:"eid|mi", c?}]`), `corpus-fhmode`, `corpus-spmode`. Yeni uygulama bunlara dokunmaz; kendi öneki `corpus2`.

### Yeni uygulamanın ekledikleri
- `mistakes[].id` ve `testler[].id`: iki cihazın eklemesi karışmasın diye. Boş yuvanın kimliği yerinden türer (`m-fizik-y-1`), oturumun testi `t` + oturum kimliği; iki cihaz aynı işi yaparsa tek kayıt kalır.
- `log.oturum{ oturumKimliği: {satir, dk, soru, konu} }`: günün toplamlarında hangi payın hangi oturumdan geldiği.
- `seans/{tarih}`: `list[{id, bas, dk, tur, sc, ders, konu, soru, y, b, plan, ref}]`. `tur`: soru, konu, karisik, fetih, defter, brans, analiz.
- `meta/v2`: `sayac` süren tek oturum, `yarim[]` başka cihazdaki oturumun geride bıraktığı oturumlar (süreleri sabit; Bugün > Bekleyenler sorar, seans kaydı oluşunca listeden düşer).

Hepsi isteğe bağlıdır; eski uygulama okumaz, kaydederken korur. Var olan alan adları ve şema değişmez.

## 2. Veri katmanı (`js/store.js`, `js/birles.js`)

**Okuma.** Ekran yalnız yerelden okur. Açılışta IndexedDB `corpus2` yüklenir, `hazir` döner; ağ beklenmez.

**Yazma.** `toplu/guncelle/yaz/sil` o anda belleğe uygular, ekrana haber verir, kuyruğu diske yazar. Ağ sonra gelir.

- Kuyruk belge başına bir giriştir: `taban` (ayrıldığı sunucu hali, sürüm, damga), `veri` (yerel hal), `giden` (yanıtı beklenen). Art arda dokunuş tek istekte birleşir.
- Gönderim: `update … eq(version) eq(updated_at) select`. 0 satır dönerse sunucudaki okunur, üç yönlü birleştirilir, yeniden denenir. Yeni belge `insert`; 23505 de çakışma sayılır.
- Yanıtı kaybolan yazma: önce sunucuya bakılır. Yazılmışsa ortak nokta o olur; kayıt ikilenmez, sonraki geri alma da kaybolmaz.
- Ağ hatası: 2, 5, 15, 30, 60 sn; okuma da aynı aralıkla kendiliğinden yeniden denenir. Bağlantı ya da sayfa dönünce hemen. Bir belgenin kendi hatası diğerlerini durdurmaz.
- Sayfa kapanırken diske inmemiş giriş `localStorage["corpus2-acil"]`e yazılır, açılışta geri alınır.
- IndexedDB açılamazsa bellekle sürülür: `durum().hata = "disk"`, kuyruğun tamamı her değişiklikte `corpus2-acil`e yazılır ve sunucuya varana kadar silinmez. Depo sonradan açılırsa (uyanınca, 2 dakikada bir) ona geçilir. `corpus2-dolu` işareti kayıtların cihazda durduğunu söyler.
- Başka hesapla giriş: eski hesabın verisi gösterilmez. Gönderilmemiş kaydı yoksa silinir; varsa giriş tamamlanmaz, `{tamam:false, baska:true, bekleyen}` döner. Yalnız `zorla:true` siler.
- Geri alınan silme belgeyi kendi `updatedAt/updatedBy` değeriyle geri yazar.

**Birleştirme.** Tek taraf değiştirdiyse o. İki taraf aynı alanı değiştirdiyse yeni olan. "Sildi" ile "düzenledi" çakışırsa düzenleme kalır.

| Yer | Kural |
|---|---|
| `mistakes[]` | benzerlikle hizalanır (id, img, soruNo, konu…), alan alan; eklenen sona gider |
| `testler[]` | eklenen/çıkan farkı; ikisi de kalır |
| `scores[]` | derse göre; `soru,d,y,b` bölünmez |
| `plan.blocks[]` | `id`'ye göre; tikler ayrı ayrı, yeniden sıralama korunur |
| `defter` | `reviews` birleşir; `box,next,done` ve `cozum,cozumAt` bölünmez |
| `log` | satır satır birleşir. Toplam = elle yazılan + `oturum` payları; aynı oturum bir kez sayılır. İki taraf da yeni satır eklediyse farklar toplanır, yalnız toplam düzeltildiyse yenisi kalır |
| `seans.list[]` | `id` ile; aynı oturum iki kez yazıldıysa dolu değer boşa yeğdir |
| `meta/v2` | iki ayrı oturumdan sonra başlayan `sayac`ta sürer, öbürü `yarim`a geçer |
| not ve ad alanları | iki taraf da değiştirdiyse ikisi de kalır: notta alt alta (eski üstte), tek satırlık alanda " · " ile. Biri ötekini içeriyorsa uzun olan. `metin-kaybi` olayı bunu bildirir, `metin` eski yazıdır |
| `exams.date` | okunamayan tarih ekranda boştur, tarih değiştirilmedikçe kayıtta olduğu gibi kalır (`db.hamTarih(id)`) |
| `config` | `topics` anahtar anahtar, `series` id ile, `pending` ekleme/çıkarma |

**Yenileme.** Realtime + görünür olunca, bağlanınca ve kanal yeniden kurulunca çekim. Çekim önce `coll,id,version,updated_at` listesini alır, yalnız değişenleri indirir. Listede olmayan belge silinmiş sayılmadan önce tek tek sorulur.

**Eski uygulamayla birlikte.** Eski uygulama belgeyi olduğu gibi üstüne yazar. Gönderilmemiş değişiklik bununla birleşir. **Sınır:** eski ekran bayat veriyle kaydederse daha önce eşitlenmiş bir değişikliği ezebilir. Bu, SQL değişmeden önlenemez. İkisini aynı anda açık tutmamak yeter.

**Oturum.** Aynı anahtar, eski uygulamadaki giriş geçerli. Oturum kendiliğinden düşerse veri ve kuyruk kalır, giriş istenir. `cikis()` önce göndermeye çalışır, gidemeyen varsa sorar; sonra IndexedDB, acil kayıt ve oturum silinir. Yalnız bu cihazdan çıkar. Başka hesap girerse eski veri silinir.

**Görseller.** İstendikçe iner, aynı anda en çok 4. Diskte 100 MB (en eski kullanılan atılır, gönderilmemiş olan atılmaz), bellekte 60 adres. Çevrimdışı eklenen fotoğraf hemen görünür, sırada bekler. `czs-` her seferinde ağdan taze sorulur.

## 3. Servis çalışanı (`sw.js`, kapsam `v2/`)

- Yalnız `LISTE`deki uygulama dosyaları. Supabase isteğine ve eski uygulamaya dokunmaz.
- Hep önbellekten açılır. Bütün dosyalar tek takımdan gelir.
- Her açılışta arkada dosyalar `no-cache` ile karşılaştırılır; sürüm numarası yok, unutulacak bir şey de yok. Fark varsa takım iki kez aynı okununca kaydedilir, sayfaya `{tur:"yeni-surum"}` gider.
- Yeni takım **bir sonraki açılışta** geçer. Sayfa isterse uygun anda (form açık değil, gizliden dönerken) `location.reload()` yapar.
- Eksik ya da yarım yayın alınmaz, eldeki sürüm kalır.
- Kaçış: `index.html`deki bekçi, uygulama 8 sn'de `window.__acildi=true` demezse çalışanı ve kabuğu siler, `?taze=` ile ağdan açar. Kod: `test/sayfa.html`. Yerel veriye dokunmaz.
- Kayıt: `register("sw.js",{updateViaCache:"none"})`. Dönüşte `controller.postMessage("bak")`.
- Yeni dosya (css, js, simge) `LISTE`ye de eklenir.

## 4. Modüller

```
v2/index.html        bekçi, ../supabase.js, <script type=module>
v2/sw.js
v2/js/ajanda-metin.js   saf
v2/js/birles.js         saf  → ajanda-metin
v2/js/core.js           saf
v2/js/store.js               → birles
```
Ekranlar yalnız `store` ve `core` kullanır; Supabase'i doğrudan çağırmaz.

### store.js
```js
const db = storeOlustur({sb?, depo?, gecikme=250, zamanAsimi=20000})
await db.baslat()            // "hazir" | "yukleniyor" | "giris" | "erisim-yok"
await db.giris(eposta, sifre, {kayit?, zorla?, sure?})   // {tamam} | {tamam:false, hata, baska?, bekleyen?}; 16 sn yanıt yoksa "Bağlantı yavaş."
await db.cikis({zorla?})     // {tamam} | {tamam:false, bekleyen}
db.hepsi(coll)               // donmuş dizi, değişmedikçe aynı başvuru
db.al(coll, id)              // donmuş belge | undefined
db.guncelle(coll, id, fn | yama, {etiket?, taslak?})   // → geri alma kimliği | null (değişmedi / belge yok)
db.yaz(coll, id, veri, {etiket?, ilk?})   // ilk: form açılırkenki hal, aradaki değişiklikle birleşir
db.sil(coll, id, {etiket?})
db.toplu(etiket, tx => {tx.al; tx.guncelle; tx.yaz; tx.sil})   // tek adım, tek geri alma
db.geriAl(kimlik)            // true | false; yalnız o adımı geri alır
db.gecmis()                  // son 40: [{id, etiket, zaman}], yeniden açılışta da durur
db.dinle(ad, f)              // → bırakma işlevi
await db.esitle()            // hepsi gittiyse true
db.durum()                   // {hal, cevrimici, canli, bekleyen, bekleyenFoto, gonderiyor, sonEsitleme, hata, kalici, kapali, metin}   // giriş ekranında bekleyen: diskte duran kayıt
db.foto.url(id) .al(id) .json(id) .ekle(dosya) .koy(id, mime, veri) .vazgec(id)
```
- `dinle`: `"exams"` (dizi), `"exams/kimlik"` (belge), `"*"` (değişen yollar), `"durum"`, `"olay"` (`{tur:"birlesti"|"silme-iptal"|"geri-geldi"|"metin-kaybi", coll, id, metin?}`).
- `updatedAt` ve `updatedBy` kendiliğinden yazılır. `fn` kopya alır; değiştirebilir ya da yenisini döndürür.
- `taslak`: belge yokken başlangıç hali (şablondan gelen plan, boş gün).
- `foto.url` sonucu saklanmaz, her çizimde yeniden istenir. Ağ yoksa ve cihazda da yoksa hata atar; sunucuda yoksa `""`.

```js
// Fetih testi + geri al
const g = db.guncelle("exams", eid, e => testEkle(e, yanlisYeri(e, mi, m), {date: bugun(), d, y, b}), {etiket: "Fethedildi"});
// Deftere taşı
const r = deftereTasi(db.al("exams", eid), mi, bugun());
if (r) db.toplu("Deftere taşındı", tx => { tx.yaz("defter", r.q.id, r.q); tx.yaz("exams", eid, r.e) });
// Plan tiki (şablondan gelse de)
const {auto, ...taslak} = planGetir(db.hepsi("plan"), gun, bugun());
db.guncelle("plan", gun, p => planIsaretle(p, blokId, true), {taslak, etiket: "Bitti"});
// Ajanda
const {gunler, uyarilar} = ajandaOku(metin, {bugun: bugun(), tarih});
db.toplu("Ajanda", tx => gunler.forEach(g => tx.yaz("log", g.date, gunKaydi(g, tx.al("log", g.date)))));
```

### core.js (hepsi saf; `bugun` dışarıdan)
- Sabit: `SABLON HATA_TIPLERI CALISMA KONU_DURUM KONU_DURUM_ACIKLAMA HATA_KODU HATA_KODU_ACIKLAMA ENERJI DEFTER_ARALIK PLAN_DERSLERI AJANDA_DERS ALTIGEN_YON`
- Tarih/biçim: `bugun() gunEkle(g,n) haftaBasi(g) gunAdi(g) sayi2(n) yuzde(oran) binlik(n) tarihKisa(g) tarihUzun(g) sure(dk) sureUzun(dk) kimlik(n)`
- Deneme: `net(d,y) denemeNet denemeSoru denemeYB denemeEksik denemeBilinmeyen denemeToplam (e)`, `genel(exams,tur) bransi(exams,seri) seri(cfg,id) etiket(e,cfg) dersNet(e,ders) seriOzet(exams,seri) karsilastir(liste,tur) uyarilar(exams,cfg) eksikNolar(exams,seri,n) denemeTaslak(tur,{exams,cfg,seriId,bugun}) denemeKaydi(form) denemeKimligi(e) fullDeneme(seri,no)`
- Yanlış: `yanlisRef(e,mi) yanlisYeri(e,mi,beklenen) yanlisEkle(e,alan) kodVer(e,mi,kod) calismaVer(e,mi,v) testEkle(e,mi,{date,d,y,b}) testSil(e,mi,sira) kodListesi(exams,cfg) hataTurleri(exams,cfg)`
- Konu: `konuOzeti(exams,cfg,"TYT"|"AYT") konuSuz(gruplar,{ders,tip,kod,calisma,kaynak,seriId,tur}) kayipDagilimi(gruplar) konuHaritasi(exams,cfg,kapsam) konuAnahtari konuDurumu durumSira konuYaz(cfg,anahtar,{s,n},bugun)`
- Fetih: `fetihAdet(m,e,cfg) fetihBilinmeyen testSayisi fetihListesi(exams,cfg,"hepsi"|"genel"|"brans") fetihSay(liste,cfg) fetihOzeti(exams,cfg,bugun,kaynak) fetihBolgeleri(liste,cfg) fetihYerlesimi(bolgeler) fetihRaporu(exams,cfg,bugun,kaynak)`
- Defter: `defterBekleyen(defter,bugun) defterTekrar(q,ok,bugun) defterYeni(alan,bugun) deftereTasi(e,mi,bugun) defterBagiKaldir(exams,qid)`
- Plan: `planGetir(planlar,gun,bugun) planIsaretle(p,blok,done) planTaslak(gun) isSuresi(is) oneriler({exams,cfg,log,planlar,defter},bugun)`
- Ajanda: `ajandaOzeti(log,bugun) haftaOzeti(log,ws) haftaMetni(w) haftalar(log) gunSoru(g) ajandaDersi(i) denemeGunleri(exams,log) enerjiVer(kayit,gun,v)`

Fetih sayımı: `defter` doluysa 0. Testi yoksa ve konu "Bilmiyorum"sa 0 (konunun durumu yoksa `tip` = `BİLİNMEYEN KONU`). Yoksa `adet`. Fethedilen = `min(adet, testler)`. Tarihi olan ve `fetihStart`tan eski olmayan denemeler girer.

### ajanda-metin.js
`ajandaOku(metin,{bugun,tarih?}) → {gunler, uyarilar}`, `ogeOku(satir)`, `gunKur(tarih,satirlar)`, `gunMetni(gun)`, `gunBasligi(tarih)`, `gunKaydi(gun,eski)`, `yilSec(ay,gun,bugun)`, `toplamSureMi(satir)`, `soruOzetiMi(satir)`, `gunaEkle(kayit,gun,satir,{dk,soru,konu,id}) / gunCikar(kayit,id)` (oturumu güne ekler, çıkarır; satırı olmayan günün toplamı ve notu kalır), `kayitSatirlari(kayit)`.

- Eski ayrıştırıcının kabul ettiği her satırı aynı sonuçla okur. Ek olarak `20.12.2026` ve `3–4 Aralık`.
- Yıl: yazılıysa o. Değilse bugüne en yakını, gelecek iki kat uzak sayılır: 1 Ocak'ta "31 Aralık" geçen yıl, 31 Aralık'ta "1 Ocak" gelecek yıl.
- `uyarilar[].neden`: `gecersiz-tarih`, `baslik-yok`, `tekrar-gun` (aynı gün iki kez yazılmış, satırlar birleşir).
- "3-4 Kasım" başlığı aynı satırları iki güne de yazar (eskisi gibi).

## Test
`node --test test/*.test.js` (`engel.test.js` denetimde bulunan hataların tekrarı), `node test/tarayici.mjs`, `node test/engel.mjs`, `node test/sw.js`, `node test/kabuk.js`, `node test/gez.js [çıktı] [cihazlar] [bos]`, `node test/sayfalar.js`. Eski kod `kaynak/corpus.html`den okunup aynı veriyle çalıştırılır; sayılar onunla karşılaştırılır. Sahte sunucu: `test/sahte-supabase.js`.
