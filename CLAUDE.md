# CORPUS Solo

CORPUS'un `solo` dalı: YKS takip uygulamasının tamamen elle yönetilen sürümü. Tek sayfa, düz HTML/CSS/JS, derleyici yok. Kullanıcı Türkçe konuşur; arayüz ve yanıtlar Türkçe, kısa ve sade olur. Asıl cihaz iPad, sonra iPhone.

**Bu dalı `main` ile birleştirme, `main`'e gönderme.** `main` canlı CORPUS'tur, ayrı bir uygulamadır.

## Dosyalar
- `kaynak/corpus.html`: ekranlar. `kaynak/elle.js`, `kaynak/elle.css`: elle düzenleme pencereleri ve Yönetim ekranı, derlemede corpus.html içine gömülür.
- `kaynak/shim.js`: Supabase köprüsü, bağlantı ve giriş ekranı, geri alma geçmişi (`window.solo`).
- `kaynak/ayar.js`: bağlantı ayarı. `kaynak/ornek.js`: uydurma örnek veri. `kaynak/kurulum.sql`: yeni veritabanı kurulumu.
- `tema/`: Apple Koyu görünümü ve logo. `docs/`: kullanıcı belgeleri.
- Kökteki `app.html`, `index.html`, `shim.js`, `ayar.js`, `ornek.js`, `kurulum.sql`, `manifest.webmanifest`, simgeler **üretilir, elle değiştirme.**

## Üretme
- `bash kaynak/yayinla.sh` üretir. `bash kaynak/yayinla.sh "mesaj"` üretip `solo` dalına gönderir. Kullanıcı istemeden gönderme.
- `tema/uygula.py` ve `kaynak/build.py` birebir satır arar. "Bulunamadı" derse betikteki satırı güncelle.
- Deneme: `python3 -m http.server`, sonra `app.html?ornek=1`. Canlı veriye deneme kaydı yazma.

## Kurallar
- **Depo herkese açık.** Şifre, gizli anahtar, e-posta, gerçek deneme sonucu ya da soru fotoğrafı ekleme. Publishable anahtar açık olabilir.
- Alan adlarını değiştirme (`docs/VERI.md`). CORPUS aynı veritabanını kullanabilir.
- Kayıt `S.db.doc(...).set/delete` ile yazılır, geri alma geçmişine kendiliğinden girer. Birden çok kaydı değiştiren iş `solo.grup(ad, fn)` ya da `islem(ad, fn, mesaj)` içinde olur, tek dokunuşla geri alınır.
- `meta/config` yazılırken var olan alanlar korunur: `cfgYaz(patch)`.
- `mistakes` sırası değişirse `tpKaydir` çağrılır, soru tipi bağları kaymasın.
- Hiçbir iş yapay zekâya bağlı olmasın. Yeni alan eklenince elle düzenleme yeri ve `docs/` da eklenir.
- Tasarım dili Apple Koyu: yeni pencere için `pencere()`, liste için `.yl`, satır için `.sr`, var olan `.btn .card .f .fg`. Yeni renk ekleme.
- Dokunma alanı en az 44 pt. Silme iki dokunuş ister.
