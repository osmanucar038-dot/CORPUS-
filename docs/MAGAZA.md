# Mağazaya çıkarma

Kullanıcı yalnız e-posta ve şifreyle girer. Herkes tek bir Supabase projesini kullanır, kimse başkasının verisini göremez. Kullanıcı Supabase kurmaz.

## 1. Ortak sunucu
1. Supabase'de **yeni** bir proje aç. Kişisel CORPUS projeni kullanma.
2. SQL Editor'da `kaynak/sunucu.sql` dosyasının tamamını çalıştır.
3. **Authentication > URL Configuration**: Site URL ve Redirect URLs alanına web sürümünün adresini yaz (`https://…/app.html`).
4. **Authentication > Sign In / Providers**: e-posta onayı açık kalsın, en kısa şifre 8 karakter olsun.
5. Az kişiyle denerken e-posta onayını kapatabilirsin (**Confirm email**), o zaman SMTP gerekmez ama unutulan şifre e-postayla sıfırlanamaz. Herkese açarken onayı aç ve **Authentication > Emails** altında kendi e-posta servisini (SMTP) bağla. Supabase'in kendi servisi saatte 2 e-posta gönderir, gerçek kullanıcıyla çalışmaz.

`kaynak/magaza.json` dosyasını doldur:

| Alan | Ne |
|---|---|
| `url`, `key` | Proje adresi ve **publishable** anahtar |
| `web` | Web sürümünün klasör adresi. Onay e-postası, şifre sıfırlama ve hesap silme sayfası için |
| `sahip`, `eposta` | Veri sorumlusunun adı ve iletişim adresi. Metinlere yazılır |
| `surum`, `tarih` | Metinlerin sürümü. Metin değişince artır, uygulama herkese yeniden sorar |

### Yer sınırı
Fotoğraf yok, kayıtlar yalnız metindir. Kullanıcı başına 6000 kayıt sınırı var (`update public.sinir set kayit = …;`). Ücretsiz projede 500 MB vardır, bir hafta kullanılmazsa duraklar, otomatik yedeği yoktur. Düzenli yedek al, kullanıcı artınca ücretli plana geç.

## 2. Veri izni
- Koşulları kabul etmeyen devam edemez. **Yapay zekâ için veri izni koşullardan ayrıdır, isteğe bağlıdır ve işaretsiz gelir.** İkisini birleştirme: rıza hizmet şartına bağlanınca geçersiz olur.
- 18 yaşından küçüğe sorulmaz, sunucu da kabul etmez.
- Toplanan: sınav türü, ay, ders bazında doğru-yanlış-boş, hata türü, test sayısı, rastgele numara. Bu numara kişiyi ayırt ettiği için veri yine kişisel veridir.
- Soru metni ve not alınmaz. Sorular yayınevlerinindir, öğrencinin izni onları kapsamaz.
- Veriyi almak için SQL Editor'da: `select * from egitim_verisi;`. İzni geri çeken anında çıkar. Daha önce indirdiğin dosyaları da güncelle.

**Yayından önce bir hukukçuya göster:** `kaynak/yasal/` metinleri, veli onayının nasıl doğrulanacağı, verinin yurt dışındaki sunucuya aktarılması (KVKK 9. madde), VERBİS kaydı gerekip gerekmediği.

## 3. Web sürümü
Hesap silme ve gizlilik sayfaları herkese açık olmalı. `bash mobil/hazirla.sh magaza` sonrası `mobil/www` klasörünü `web` adresine koy.
- Gizlilik: `<web>/yasal/gizlilik.html`
- Hesap silme: `<web>/yasal/hesap-sil.html`

## 4. Android
Paket GitHub'da derlenir, bilgisayar gerekmez.
- **Deneme:** `deneme-1` etiketi gönder. Actions sayfasından `.apk` indir, telefona kur.
- **Mağaza:** imza anahtarı üret, depoda **Settings > Secrets > Actions**'a ekle, `magaza-1` etiketi gönder, çıkan `.aab` dosyasını Play Console'a elle yükle.

```bash
keytool -genkeypair -v -keystore yayin.jks -alias solo -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 yayin.jks
```
Secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`solo`). Anahtarı ve şifreyi güvenli yerde sakla, depoya koyma.

Play Console:
- Yeni kişisel hesapta önce en az 12 kişiyle 14 gün kesintisiz kapalı test gerekir.
- **Data safety:** e-posta, uygulama içeriği. Aktarım şifreli. Satış ve reklam yok. Veri izni için "isteğe bağlı" ve gerçek kullanım amacını yaz.
- Hesap silme adresini ve gizlilik adresini gir. Hedef kitleye 13–17 seçersen ek kurallar gelir, formdaki soruları doğru cevapla.
- İnceleme için bir deneme hesabı ver.

## 5. iPhone ve iPad
Mac ve Xcode gerekir. `bash mobil/hazirla.sh magaza`, sonra `cd mobil && npx cap open ios`. Signing'de hesabını seç, **Product > Archive**.
- App Store Connect'te gizlilik adresini, App Privacy cevaplarını (`PrivacyInfo.xcprivacy` ile aynı) ve deneme hesabını gir.
- Apple yalnız siteyi paketleyen uygulamayı reddeder (4.2). İnceleme notuna telefona özgü kısımları yaz: hatırlatma bildirimi, kalemle çözme, hesapsız deneme.

## Yayından önce değiştirilebilen tek şey
`com.corpussolo.app` kimliği ilk yüklemeden sonra değişmez. Değiştireceksen önce değiştir: `mobil/capacitor.config.json`, `mobil/android/app/build.gradle`, `MainActivity`nin klasörü, `strings.xml`, Xcode projesi.

## Henüz denenmedi
Android ve iPhone paketleri derlenip gerçek telefonda çalıştırılmadı. İlk `deneme-1` paketinde şunlara bak: çentik ve alt çubuk boşlukları, bildirim, yedek paylaşma, geri tuşu, onay e-postasından dönüş.

Kaynaklar (30 Aralık 2026): [KVKK, hizmetin rıza şartına bağlanması](https://www.kvkk.gov.tr/Icerik/8338/2025-1072), [Play hesap silme](https://support.google.com/googleplay/android-developer/answer/13327111), [Play kapalı test](https://support.google.com/googleplay/android-developer/answer/14151465), [Apple inceleme kuralları](https://developer.apple.com/app-store/review/guidelines/), [Supabase e-posta sınırı](https://supabase.com/docs/guides/auth/rate-limits).
