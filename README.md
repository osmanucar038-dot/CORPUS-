# CORPUS Solo

YKS (TYT/AYT Sayısal) takip uygulaması. CORPUS'un elle yönetilen sürümü: her kayıt uygulamanın içinden eklenir, değiştirilir, silinir ve geri alınır. Yapay zekâ gerekmez. Bu dal mağaza sürümüdür: kullanıcı yalnız hesap açar, veritabanı kurmaz.

iPad ve iPhone için tasarlandı. Düz HTML/CSS/JS, derleyici yok. Veri ortak bir Supabase projesinde, her kullanıcıya ayrı durur.

## Belgeler
- [Mağazaya çıkarma](docs/MAGAZA.md): sunucu, veri izni, Android, iPhone
- [Kullanım](docs/KULLANIM.md): hangi işlem nerede yapılır
- [Veri yapısı](docs/VERI.md): kayıtlar ve alanlar
- [Geliştirme](CLAUDE.md): dosyalar ve kurallar

## Kurmadan bak
```bash
python3 -m http.server 8000
```
`http://localhost:8000/app.html?ornek=1` adresi uydurma veriyle açılır, hiçbir şey kaydetmez.
