# CORPUS

YKS (TYT/AYT Sayısal) takip uygulaması. Tek sayfa, düz HTML/CSS/JS, derleyici yok. Kullanıcı Türkçe konuşur; arayüz ve yanıtlar Türkçe, kısa ve sade olur. Asıl cihaz iPad, sonra iPhone (ana ekrana eklenmiş web uygulaması).

Canlı: https://osmanucar038-dot.github.io/CORPUS-/ (GitHub Pages, `main` dalı, kök klasör). `main`'e giden her şey birkaç dakikada canlıya çıkar.

## Nerede ne var
- `kaynak/corpus.html` — **asıl kaynak.** İşlev burada değişir.
- `kaynak/shim.js` — `claude.use("db" | "assets")` çağrılarını Supabase'e bağlar, giriş ekranı.
- `tema/apple.css`, `tema/apple.js` — Apple Koyu görünümü. Görünüm burada değişir. `tema/logo/` simgeler.
- `tema/canli.css`, `tema/canli.js`, `tema/canli2.js`, `tema/canli3.js` — canlı temalar (Orman … Osman’ın Speciali), Apple iskeletinin üstünde. Seçim Daha > Tema, `meta/config.skin` (orman, sakura, special…). `dataset.skin` canlı temada da "apple" kalır, rengi `dataset.tema` seçer.
- `kaynak/karne.js` — Karneden ekle: Okulizyon karnesini okur. `pdfoku.js`, `pdfoku-isci.js` kökte durur (pdf.js, Apache 2.0), değiştirme.
- `kaynak/setup.sql` — veritabanı kurulumu (bilgi için, yeniden çalıştırma).
- `app.html`, `index.html`, `yeni.html`, `shim.js`, `karne.js`, `manifest.webmanifest`, simgeler — **üretilir, elle değiştirme.**

- `solo/` — CORPUS Solo, ayrı uygulama (`.../CORPUS-/solo/`). Kaynağı `solo` dalında, burada yalnız üretilmiş dosyaları durur. Elle değiştirme, silme.
- `ogrenci/` — CORPUS Solo'nun çok kullanıcılı sürümü (`.../CORPUS-/ogrenci/`), ayrı Supabase projesi. Kaynağı `magaza` dalında, burada yalnız üretilmiş dosyaları durur. Elle değiştirme, silme.

## Üretme ve yayın
- `bash kaynak/yayinla.sh` siteyi üretir ve temayı uygular, göndermez.
- `bash kaynak/yayinla.sh "mesaj"` aynısını yapıp `main`'e gönderir. Kullanıcı istemeden gönderme.
- `tema/uygula.py` kaynakta birebir satır arar. "Bulunamadı" derse o satır değişmiştir, betikteki satırı güncelle; temasız yayınlama.
- Başka bir Claude sohbeti de bu depoyu kullanır. İşe `git pull` ile başla.

## Veri
Supabase `docs(coll, id, data jsonb)`: `exams`, `log` (ajanda), `plan`, `defter`, `tipler`, `meta/config`. Görseller `blobs`.
- `exams`: scores [{ders, soru, d, y, b}], mistakes [{ders, grup, konu, durum, soruNo, hk, img, testler, defter}]. Net = D − Y/4.
- `tipler` (Konular > Soru tipleri): {sinav, ders, tip, hk, neden, ipucu, ornekler ["denemeId|yanlış sırası"], durum acik|tamam}. Kaç kez kaçtığı `ornekler`den sayılır. Yeni yanlış girilince uyan tipe eklenir, bir tip ikinci kez görülünce yeni kart açılır. `neden` yalnız kullanıcının söylediğidir, tahmin yazılmaz. Yeni yanlış `mistakes` listesinin sonuna eklenir, sıra bozulursa bağlar kayar.
- Soru tipleri sayfası pano olarak açılır (`vPano`), liste ikinci görünüm. Kırmızı ip aynı soru tipi, noktalı ip aynı `grup`. Panoda `blobs` içindeki `th-<görsel>` küçük kopyası kullanılır, yoksa uygulama üretir. Kalem çözümü yanlışın içine `cozum`, `cozumAt`, `czid` olarak yazılır; bu alanlar korunur.
- `bilgi` (Konular > Bilmediklerim): {soru, cevap, ders, sinav, kaynak "denemeId|yanlış sırası", durum acik|tamam, created}. Tek cümlelik bilgi eksikleri durur, baştan bilinmeyen koca konular (türev gibi) Konu durumunda kalır. Kavram eksiği çıkan yeni yanlışta kayıt açılır, aynı bilgi ikinci kez açılmaz.
- `defter.yazi` (yazılı soru): {metin, siklar [en çok 5, harfsiz], dogru "A".."E" ya da "", sekil [blobs kimliği]}. Varsa defterde fotoğraf yerine bu görünür, "Çöz" ekranında çözülür. Yazım: `\frac{a}{b}`, `\sqrt{a}`, `\sqrt[3]{a}`, `x^{2}`, `a_{1}`, `**kalın**`, `__altı çizili__`, `| tablo | satırı |`, şeklin yeri `[sekil1]`. Gerisi düz metin, her satır bir paragraf. JSON içinde ters bölü çift yazılır.
- Deftere soru eklenince `yazi` da yazılır: fotoğraftaki baskı birebir geçirilir, kalem izi, işaret ve cevap metne girmez. `img` silinmez. Şekil varsa fotoğraftan kesilip `blobs`a konur, kesitte cevabı ele veren iz olmasın. `dogru` fotoğraftaki doğru cevap işaretinden alınır ve soru çözülerek denetlenir; ikisi uymuyorsa boş bırakılıp kullanıcıya sorulur. Okunmayan yer uydurulmaz. Kullanıcı "defteri yaz" derse `yazi`sı olmayan, fotoğraflı ve öğrenilmemiş sorular tamamlanır.
- `hk`: K bilmiyordum, Y yanlış yöntem, İ işlem hatası, O yanlış okuma, Z süre yetmedi.
- `meta/config` yazılırken var olan alanlar korunur, özellikle `temaV` ve `skin`.
- `meta/config.gizli`: Fetihte ve panoda gösterilmeyen konu anahtarları (`tk(sınav, ders, grup)`). Kayıt ve analiz durur. Kullanıcı isteyince eklenir, çıkarılınca geri gelir.
- Alan adlarını değiştirme, eski kayıtlar bozulur.
- `meta/space` eski Uzay sekmesinin verisi (yıldız, blueprint, ısı görünümleri kullanıcı isteğiyle kaldırıldı, 28 Aralık 2026). Kayıt duruyor, uygulama okumaz. Bu sekmeyi geri ekleme.
- Yerelde giriş yapılmadan veri gelmez. Deneme için sahte veri kullan, canlı veriye deneme kaydı yazma.

## Kurallar
- **Depo herkese açık.** Şifre, gizli anahtar, e-posta, gerçek deneme sonucu ya da soru fotoğrafı ekleme. `shim.js` içindeki `sb_publishable_` anahtarı herkese açık olabilir, o normal.
- Sosyal yanlışları (Tarih, Coğrafya, Felsefe, Din) Fetihe girmez, Yanlış Defterine eklenir (branş ve genel deneme). `next` günleri dağıtılır, bir güne 4-5 sorudan fazla yığılmaz.
- Fetih haritasına defterdeki ve durumu "Bilmiyorum" olan konulardaki yanlışlar girmez. Her bölge bir ders, altıgenler bitişik.
- Problemler tek konu değildir: Sayı, Hız, Yüzde, Yaş gibi türüyle durur.
- Planda ders satırının altına konu yazılmaz.
- Yapılmayan dersler ertesi gün hatırlatılmaz.
- Dokunma alanı en az 44 pt. Yanlış basılabilen her işlemin geri alması olsun.

## Pano (Konular > Soru tipleri)
- Yerleşim (`pnGraf`, `pnKume`, `pnYer`): fotoğraflar doğrudan birbirine bağlanır, arada konu düğümü yok (kullanıcının isteği). Soru tipi notu tek iple bir fotoğrafa bağlıdır. Birçok yerleşim denenir, iplerin en az kesiştiği seçilir. Tohum sabittir, aynı veri aynı yerleşimi verir.
- Kart ölçüleri `PNW`, `PNH`, `PNT`; CSS'teki `.pnc`, `.pnt` ile aynı kalmalı.
- Düz kırmızı ip aynı soru tipi, noktalı gri ip aynı konu, kesikli renkli ip aynı hata türü (yalnız başka bağla ağa katılmayanları bağlar). Kartın sol üstündeki nokta hata kodudur (`HKC`).
