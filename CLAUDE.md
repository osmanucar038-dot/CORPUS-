# CORPUS

YKS (TYT/AYT Sayısal) takip uygulaması. Tek sayfa, düz HTML/CSS/JS, derleyici yok. Kullanıcı Türkçe konuşur; arayüz ve yanıtlar Türkçe, kısa ve sade olur. Asıl cihaz iPad, sonra iPhone (ana ekrana eklenmiş web uygulaması).

Canlı: https://osmanucar038-dot.github.io/CORPUS-/ (GitHub Pages, `main` dalı, kök klasör). `main`'e giden her şey birkaç dakikada canlıya çıkar.

## Nerede ne var
- `kaynak/corpus.html` — **asıl kaynak.** İşlev burada değişir.
- `kaynak/shim.js` — `claude.use("db" | "assets")` çağrılarını Supabase'e bağlar, giriş ekranı.
- `tema/apple.css`, `tema/apple.js` — Apple Koyu görünümü. Görünüm burada değişir. `tema/logo/` simgeler.
- `kaynak/setup.sql` — veritabanı kurulumu (bilgi için, yeniden çalıştırma).
- `app.html`, `index.html`, `yeni.html`, `shim.js`, `manifest.webmanifest`, simgeler — **üretilir, elle değiştirme.**

## Üretme ve yayın
- `bash kaynak/yayinla.sh` siteyi üretir ve temayı uygular, göndermez.
- `bash kaynak/yayinla.sh "mesaj"` aynısını yapıp `main`'e gönderir. Kullanıcı istemeden gönderme.
- `tema/uygula.py` kaynakta birebir satır arar. "Bulunamadı" derse o satır değişmiştir, betikteki satırı güncelle; temasız yayınlama.
- Başka bir Claude sohbeti de bu depoyu kullanır. İşe `git pull` ile başla.

## Veri
Supabase `docs(coll, id, data jsonb)`: `exams`, `log` (ajanda), `plan`, `defter`, `tipler`, `meta/config`. Görseller `blobs`.
- `exams`: scores [{ders, soru, d, y, b}], mistakes [{ders, grup, konu, durum, soruNo, hk, img, testler, defter}]. Net = D − Y/4.
- `tipler` (Konular > Soru tipleri): {sinav, ders, tip, hk, neden, ipucu, ornekler ["denemeId|yanlış sırası"], durum acik|tamam}. Kaç kez kaçtığı `ornekler`den sayılır. Yeni yanlış girilince uyan tipe eklenir, bir tip ikinci kez görülünce yeni kart açılır. `neden` yalnız kullanıcının söylediğidir, tahmin yazılmaz. Yeni yanlış `mistakes` listesinin sonuna eklenir, sıra bozulursa bağlar kayar.
- Soru tipleri sayfası mantar pano olarak açılır (`vPano`), liste ikinci görünüm. Kırmızı ip aynı soru tipi, beyaz ip aynı `grup`. Panoda `blobs` içindeki `th-<görsel>` küçük kopyası kullanılır, yoksa uygulama üretir. Kalem çözümü yanlışın içine `cozum`, `cozumAt`, `czid` olarak yazılır; bu alanlar korunur.
- `hk`: K bilmiyordum, Y yanlış yöntem, İ işlem hatası, O yanlış okuma, Z süre yetmedi.
- `meta/config` yazılırken var olan alanlar korunur, özellikle `temaV` ve `skin`.
- Alan adlarını değiştirme, eski kayıtlar bozulur.
- Yerelde giriş yapılmadan veri gelmez. Deneme için sahte veri kullan, canlı veriye deneme kaydı yazma.

## Kurallar
- **Depo herkese açık.** Şifre, gizli anahtar, e-posta, gerçek deneme sonucu ya da soru fotoğrafı ekleme. `shim.js` içindeki `sb_publishable_` anahtarı herkese açık olabilir, o normal.
- Fetih haritasına defterdeki ve durumu "Bilmiyorum" olan konulardaki yanlışlar girmez. Her bölge bir ders, altıgenler bitişik.
- Problemler tek konu değildir: Sayı, Hız, Yüzde, Yaş gibi türüyle durur.
- Planda ders satırının altına konu yazılmaz.
- Yapılmayan dersler ertesi gün hatırlatılmaz.
- Dokunma alanı en az 44 pt. Yanlış basılabilen her işlemin geri alması olsun.

## Pano dalı: tasarım bekliyor
Bu dal (`pano`) canlıda değil. İşlev bitti, kullanıcı görünümü uygulama temasına uymuyor diye beğenmedi.
- Değişecek yer: `kaynak/corpus.html` içinde `.pn*` stilleri, `pnMantar()` (zemin dokusu), `vPano()` içindeki ip ve raptiye renkleri. Tema kuralları `tema/apple.css` içine de yazılabilir.
- Korunacak: kart ölçüleri `PNW`, `PNH`, `PNX`, `PNY` ile `.pnc`, `.pnt` genişlik ve yüksekliği aynı kalmalı, ipler bunlara göre çizilir. `data-ps`, `data-pt`, `data-th`, `data-pnd`, `data-pnm` ve `pn` ile başlayan id'ler değişmez.
- Anlamı olan renkler: iki ip türü birbirinden ayrılmalı (aynı soru tipi, aynı konu). Raptiye rengi hata kodudur (`HKC`).
- Kullanıcı önizlemeyi onaylayınca `main`'e birleştirilir, bu bölüm silinir. Bu daldayken `yayinla.sh "mesaj"` çalıştırma.
