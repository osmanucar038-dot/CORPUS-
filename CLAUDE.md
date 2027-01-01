# CORPUS Solo

CORPUS Solo'nun `magaza` dalı: Play Store ve App Store için, çok kullanıcılı, tek ortak Supabase'e bağlı sürüm. Tek sayfa, düz HTML/CSS/JS, derleyici yok. Kullanıcı Türkçe konuşur; arayüz ve yanıtlar Türkçe, kısa ve sade olur. Asıl cihaz iPad, sonra iPhone.

**Bu dalı `main` ya da `solo` ile birleştirme, onlara gönderme.** `solo` kişisel sürümdür. `main` canlı CORPUS'tur, ayrı bir uygulamadır.

## Dosyalar
- `kaynak/corpus.html`: ekranlar. `kaynak/elle.js`, `kaynak/elle.css`: elle düzenleme pencereleri ve Yönetim ekranı, derlemede corpus.html içine gömülür.
- `kaynak/shim.js`: Supabase köprüsü, bağlantı ve giriş ekranı, geri alma geçmişi (`window.solo`).
- `kaynak/magaza.json`: sunucu adresi, publishable anahtar, veri sorumlusu, metin sürümü. `kaynak/sunucu.sql`: ortak veritabanı. `kaynak/yasal/`: koşullar, gizlilik, hesap silme.
- `kaynak/baglan.js` (Supabase'de adı `quick-api`, MCP) ve `kaynak/yz-baglanti.sql`: kullanıcının kendi yapay zekâsını bağlaması. Yetki `yz_islem` içinde denetlenir, fonksiyon gizli anahtar kullanmaz. Veri yapısı değişirse `KILAVUZ` ve `yz_denetle` de değişir.
- `kaynak/rehber.js`: Rehber ve yapay zekâ bağlama adımları. Uygulamada `#rehber`, girişte pencere, dışarıda `rehber.html#konu` (IB için `rehber.html?ib#konu`). YKS metninde IB, IB metninde YKS geçmez. Düğme adı değişirse burası da güncellenir.
- `kaynak/calis.js`: kronometre, çalışma odası, bildirim ayarı. Kronometre cihazda durur (localStorage), bitince ajandaya yazılır. Oda 15 saniyede bir sorar, Realtime yok.
- `kaynak/oda.sql`: odalar. Ortak salonda takma ad ve bilinen ders adı, yazışma yok. `kaynak/bildirim.sql`, `bildirim-zaman.sql`, `bildirim-fonk.js` (Edge Function "bildirim"), `sw.js`: bildirimler.
- `kaynak/koc.js`, `kaynak/kocluk.sql`: koçluk. Koç yalnız `koc_veri` ile okur, kayıtlara yazamaz.
- `mobil/`: telefon projeleri (Capacitor). `mobil/kopru.js` bildirim, paylaşma, geri tuşu. `kaynak/ornek.js`: uydurma örnek veri.
- `tema/`: Apple Koyu görünümü ve logo. `docs/`: kullanıcı belgeleri.
- Kökteki `app.html`, `index.html`, `shim.js`, `ayar.js`, `ornek.js`, `kurulum.sql`, `manifest.webmanifest`, simgeler **üretilir, elle değiştirme.**

## Üretme
- `bash mobil/hazirla.sh` üretir ve telefon projelerine kopyalar. Yayın adımları `docs/MAGAZA.md`. Web sürümü `main` dalındaki `ogrenci/` klasörüdür: kökteki üretilmiş dosyalar ve `yasal/` oraya kopyalanır. Kullanıcı istemeden gönderme.
- `tema/uygula.py` ve `kaynak/build.py` birebir satır arar. "Bulunamadı" derse betikteki satırı güncelle.
- Deneme: `python3 -m http.server`, sonra `app.html?ornek=1`. Canlı veriye deneme kaydı yazma.

## Kurallar
- **Yapay zekâ eğitimi için veri toplanmaz** (kullanıcının kararı, 30 Aralık 2026). İzin sorusu, eğitim görünümü ya da benzeri geri eklenmez.
- Fotoğraf yoktur, geri eklenmez.
- Her tabloda satır güvenliği `uid = auth.uid()` ile durur. Yeni tablo eklenince iki hesapla sızıntı denenir. Gizli anahtar uygulamaya girmez.
- Anlık eşitleme (Realtime) açılmaz: silme bildirimleri satır güvenliğinden geçmez, başkasının kayıt kimliğini sızdırır.
- **Depo herkese açık.** Şifre, gizli anahtar, e-posta, gerçek deneme sonucu ya da soru fotoğrafı ekleme. Tek istisna `kaynak/magaza.json`: veri sorumlusunun iletişim adresi, kullanıcı kendisi verdi. Publishable anahtar açık olabilir.
- Alan adlarını değiştirme (`docs/VERI.md`). CORPUS aynı veritabanını kullanabilir.
- Kayıt `S.db.doc(...).set/delete` ile yazılır, geri alma geçmişine kendiliğinden girer. Birden çok kaydı değiştiren iş `solo.grup(ad, fn)` ya da `islem(ad, fn, mesaj)` içinde olur, tek dokunuşla geri alınır.
- `meta/config` yazılırken var olan alanlar korunur: `cfgYaz(patch)`.
- `meta/config.alan`: boş ya da `say` Sayısal, `ea` Eşit Ağırlık. AYT dersleri `TPL.AYT` üzerinden gelir. AYT Tarih = Tarih-1, AYT Coğrafya = Coğrafya-1. Sözel yok (Osman istemedi). `ib` IB Diploma: kod `kaynak/ib.js`, veri `meta/config.ib` ve `exams` içinde kind "IB" (`S.ibS`), YKS ekranlarına karışmaz. Son YKS alanı `alanYks`. Alan değişince eski kayıt değişmez.
- `mistakes` sırası değişirse `tpKaydir` çağrılır, soru tipi bağları kaymasın.
- Hiçbir iş yapay zekâya bağlı olmasın. Yeni alan eklenince elle düzenleme yeri ve `docs/` da eklenir.
- Tasarım dili Apple Koyu: yeni pencere için `pencere()`, liste için `.yl`, satır için `.sr`, var olan `.btn .card .f .fg`. Yeni renk ekleme.
- Dokunma alanı en az 44 pt. Silme iki dokunuş ister.
- `kur.html` yalnız sunucu sahibi içindir, web'e konmaz.
- Sınav tarihi `elle.js` içindeki `SINAV`dadır, ÖSYM yeni takvim açıklayınca güncelle.
- `kaynak/karne.js` Okulizyon karnesini okur (PDF ya da metin), kazanımı `GRUP` tablosuyla konu grubuna çevirir. Gerçek karneyle yalnız TYT denendi. `pdfoku.js` ve `pdfoku-isci.js` pdf.js kitaplığıdır (Apache 2.0), elle değiştirme. Gerçek karneyi depoya koyma.
- **Yama notları:** kullanıcının göreceği her yenilik ya da düzeltme yayınlanırken `elle.js` içindeki `YAMA` listesinin en üstüne, `no` bir artırılarak kısa ve sade yazılır (Osman'ın kuralı, 30 Aralık 2026).
- **Temalar:** Apple Koyu, Orman, Okyanus, Peri Tozu. Hepsi `data-skin="apple"` üstündedir, `data-tema` rengi ve manzarayı seçer (`tema/canli.css`, `tema/canli.js`, `tema/canli2.js` (on ek tema), `tema/canli3.js` (Osman’ın Speciali, çalan pedallar)). Eski görünümler Osman'ın isteğiyle kaldırıldı, geri eklenmez. Bilinen karakter ya da marka çizilmez.
