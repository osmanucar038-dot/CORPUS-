# Veri yapısı

`docs(coll, id, data jsonb)` kayıtları tutar, her satır `uid` ile bir kullanıcıya aittir. `profil` koşul ve izin durumudur. Alanlar CORPUS ile aynıdır, fotoğraf alanları (`img`, `cozum`) yoktur. **Alan adlarını değiştirme, eski kayıtlar bozulur.**

## exams: deneme
- `kind`: `TYT`, `AYT`, `BRANS`. `name`, `publisher`, `date` (`2027-01-31`), `note`
- Branşta `series` (seri kimliği) ve `no`
- `scores`: `[{ders, soru, d, y, b}]`. Net saklanmaz, D − Y/4 ile hesaplanır
- `ignoreMissCheck`: yanlış sayısı uyarısı kapalı
- `mistakes`:

| Alan | Anlam |
|---|---|
| `ders`, `grup`, `konu` | Ders, ortak konu grubu, asıl konu |
| `soruNo`, `adet` | Soru numarası, kaç soru |
| `durum` | `Yanlış`, `Boş` |
| `tip` | `Konu Eksiği`, `Konu / Soru Tipi`, `DİKKAT HATASI`, `BİLİNMEYEN KONU` ya da boş |
| `calisma` | `Tekrar / Çalışma Bekliyor`, `Konu Öğrenildi`, `Soru Çözümü Yapıldı` |
| `hk` | `K` bilmiyordum, `Y` yanlış yöntem, `İ` işlem hatası, `O` yanlış okuma, `Z` süre yetmedi |
| `testler` | `[{date, d, y, b}]`. Sayısı `adet`e ulaşınca fethedilir |
| `defter` | Deftere taşındıysa defter kaydının kimliği |

Soru tipleri yanlışa sırasıyla bağlanır. Ham kayıtta `mistakes` sırasını değiştirirsen bağ kayar. Deneme penceresi bağı kendisi düzeltir.

## log: ajanda günü (kimlik tarih)
`lines` yazdığın satırlar. `items` okunan kayıtlar `[{raw, tur, s, d, soru, dk, sure, brans, sonuc}]`. `min` toplam dakika, `soruTop`, `videoTop`, `off`, `note`, `enerji` (1–5). `elle`: elle düzeltilen alanlar, satırlar yeniden okununca da korunur.

## plan: günlük plan (kimlik tarih)
`blocks`: `[{id, ders, is, done}]`. `ifthen`: eğer–o zaman notu.

## defter: yanlış soru
`sinav, ders, unite, konu, sinif, grup, durum, kaynak, soruNo, not, hk, img, created`. Tekrar: `box` (0–4), `next` (tarih), `reviews` `[{date, ok}]`, `done`. Aralıklar 1, 3, 7, 21 gün. `from`: geldiği deneme.

`yazi`: sorunun yazılı hali `{metin, siklar, dogru, sekil}`. Varsa fotoğraf yerine bu görünür. Yazım: `\frac{a}{b}`, `\sqrt{a}`, `x^{2}`, `a_{1}`, `**kalın**`, `__altı çizili__`, `| tablo | satırı |`, şeklin yeri `[sekil1]`. `sekil` fotoğraf kimlikleri listesidir.

## tipler: soru tipi
`sinav, ders, tip, hk, neden, ipucu`, `ornekler` `["denemeKimliği|yanlışSırası"]`, `durum` (`acik`, `tamam`).

## meta/config: ayarlar
- `series`: `[{id, label, publisher, soru, parts: [{ders, soru}], fillGaps}]`
- `topics`: `{"TYT|Ders|Konu": {s, n, u}}`. `s` durum, `n` not, `u` tarih
- `gizli`: Fetihte ve panoda gösterilmeyen konu anahtarları
- `fetihStart`: Fetih başlangıcı
- `reminders`: `[{id, text, at, done}]`, `pending`: `[{text, added}]`
- `planDers`: plan ders listesi, `oneri`: `[{d, w}]` öneriler
- `hedef`: `{TYT: {ders: net}, AYT: {ders: net}}`. `sinav`: `{t, a, gizli}` sınav tarihleri, `gizli` sayacı kapatır. `turBitti`: turun ayarları görüldü, `turPanel`: panel gezisi görüldü
- `skin`, `temaV`: görünüm. `sonYedek`: son yedek tarihi, `yedekErt`: yedek hatırlatmasının ertelendiği gün

`meta/space` eski bir ekranın verisidir, okunmaz.
