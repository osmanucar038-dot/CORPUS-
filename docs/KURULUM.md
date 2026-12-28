# Kurulum

İki yol var. Verin zaten CORPUS'taysa ilkini seç.

## A. CORPUS'taki veriyle kullan
1. Uygulamayı aç, **CORPUS'taki verimi kullan**'a dokun.
2. CORPUS'taki e-posta ve şifrenle gir.

Veritabanı aynıdır: Solo'da yaptığın değişiklik CORPUS'ta da görünür. Bu yolda `kurulum.sql` çalıştırma. Çalıştırırsan Claude'un erişimi ve ana ekran widget bağlantısı kapanır.

İlk iş olarak Daha > Yönetim > Yedek'ten yedek al.

## B. Yeni veritabanı kur

### 1. Supabase projesi
1. [supabase.com](https://supabase.com) hesabı aç, **New project** de.
2. Ad ver, veritabanı şifresini güvenli bir yere kaydet. Uygulama bu şifreyi istemez.
3. Bölge olarak sana yakın birini seç (ör. Frankfurt). Kurulmasını bekle.

### 2. Tablolar
1. Sol menüden **SQL Editor**'ı aç.
2. [`kurulum.sql`](../kurulum.sql) dosyasının tamamını yapıştır, **Run**'a bas. Uygulamadaki **Kurulum SQL'ini kopyala** düğmesi aynı metni verir.

### 3. Adres ve anahtar
- **Proje adresi:** `https://<proje-kodu>.supabase.co`. **Connect** penceresinde yazar.
- **Publishable anahtar:** **Settings > API Keys**. `sb_publishable_` ile başlar.

`sb_secret_` ile başlayan ya da `service_role` yazan anahtarı hiçbir yere yapıştırma. O anahtar bütün kuralları aşar.

### 4. Giriş adresi
**Authentication > URL Configuration** içinde:
- **Site URL:** uygulamanın adresi, ör. `https://kullanici.github.io/depo/app.html`
- **Redirect URLs:** aynı adres

Yanlışsa onay ve şifre sıfırlama e-postaları başka bir sayfa açar.

### 5. Bağlan ve hesap aç
1. Uygulamada **Yeni veritabanı bağla**'ya dokun, adresi ve anahtarı yapıştır.
2. E-posta ve şifre yaz, **İlk kez: hesap aç**'a dokun.
3. E-postana gelen onay bağlantısına dokun, uygulamaya dönüp giriş yap.

**İlk giriş yapan hesap verinin sahibi olur.** Diğer hesaplar veriyi göremez.

### 6. Kaydı kapat
Girdikten sonra **Authentication > Sign In / Providers** içinde **Allow new users to sign up**'ı kapat.

### 7. Eski veriyi taşı (isteğe bağlı)
1. Önce A yolundan bağlan, Yönetim > Yedek'ten fotoğraflı yedek al.
2. Yönetim > Hesap ve bağlantı > **Bağlantıyı değiştir**, sonra yeni veritabanını bağla.
3. Yönetim > Yedek > **Dosya seç**, yedeği geri yükle.

## Yayınlama (GitHub Pages)
1. Dosyaları kendi deponun `main` dalına koy.
2. Depoda **Settings > Pages**: kaynak **Deploy from a branch**, dal `main`, klasör `/ (root)`.
3. Birkaç dakika sonra `https://<kullanıcı>.github.io/<depo>/` açılır.

Her cihazda bağlantı sorulmasın istersen `kaynak/ayar.js` içindeki `url` ve `key` alanlarını doldur, `bash kaynak/yayinla.sh` çalıştır. Publishable anahtarın herkese açık depoda durması sorun değildir, veriyi satır güvenliği korur.

## Ana ekrana ekle
iPhone ve iPad'de Safari'de aç, **Paylaş > Ana Ekrana Ekle**. Ana ekrandaki uygulama Safari'den ayrı durur, bağlantıyı ve girişi orada bir kez daha yaparsın.

## Ücretsiz planın sınırları
- Bir hafta yeterince kullanılmayan proje duraklatılır. Supabase panelinde projeyi açıp **Resume project** de. Duraklatılan proje bir yıl içinde geri açılabilir.
- Veritabanı 500 MB. Fotoğraflar da veritabanında durur.
- Otomatik yedek yoktur. Yönetim > Yedek'ten düzenli yedek al.

Kaynak: [fiyatlar](https://supabase.com/pricing), [duraklatma](https://supabase.com/docs/guides/platform/free-project-pausing) (28 Aralık 2026'da bakıldı).

## Sorun çözme
| Gördüğün | Yap |
|---|---|
| Tablolar kurulmamış | 2. adımı çalıştır |
| Anahtar bu projeye ait değil | Adres ve anahtar aynı projeden mi, bak |
| Adrese ulaşılamadı | İnterneti kontrol et. Proje duraklatılmış olabilir |
| E-postana gelen onay bağlantısına dokun | Önemsiz klasörüne de bak |
| Bu hesabın bu veriye erişimi yok | Verinin sahibi başka bir hesap. **Başka hesapla gir** |
| Şifreyi unuttum | E-postanı yaz, **Şifremi unuttum**'a dokun |
| Diğer cihazda hemen görünmüyor | Uygulamayı kapatıp aç. Sürerse `kurulum.sql`'i yeniden çalıştır (yalnız B yolunda) |

Sahibi değiştirmek için, yalnız B yolunda, SQL Editor'da `delete from public.owner;` çalıştır. Hemen ardından doğru hesapla gir.
