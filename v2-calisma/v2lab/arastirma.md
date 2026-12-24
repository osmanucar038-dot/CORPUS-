# CORPUS: araştırmadan çıkan kurallar

Uygulamayı yapanlar için. Tarih: 24 Aralık 2026. Sınava 177 gün (19 Haziran 2027 varsayıldı, ayardan değişir).

**Önce şunu bil:**
- Hiçbir makalenin tam metni okunmadı. Yayıncı siteleri bu ortamda kapalıydı. Bilgiler arama sonuçlarındaki özet ve alıntılardan geldi. Tek açılan sayfa FSRS'in GitHub sayfası.
- Hiçbir çalışma YKS öğrencisi üzerinde değil. Çoğu ABD'li ortaokul ya da üniversite öğrencisi.
- Her kuralda iki şey ayrı yazıldı: **Kanıt** (araştırmanın bulduğu) ve **Bizim seçimimiz** (makul ama denenmemiş sayı).
- Güç: **güçlü** = birden çok çalışma ya da iyi bir deney aynı yönü gösteriyor. **orta** = yön belli, uygulamaya aktarma tahmin. **zayıf** = küçük, dolaylı ya da çelişkili.
- Arayüzde "netini artırır", "kalıcı öğrenildi", "bilimsel olarak en iyi" yazılmaz.

---

## 1. On dört kural

### Kural 1. Defterde 32. günden sonra da tekrar olsun
**Güç: orta**
- **Davranış:** Adımlar `[1, 3, 7, 21, 30, 45]` gün, sonra bir **son kontrol**. Son kontrol sınavdan 21 ile 10 gün önce (29 Mayıs - 9 Haziran).
- Sıradaki tekrar son kontrol penceresine denk gelir ya da onu geçerse doğrudan pencereye konur. Bugün eklenen soru: 25 Ara, 28 Ara, 4 Oca, 25 Oca, 24 Şub, 10 Nis, son kontrol.
- Yanlış: ertesi güne döner, `box` 0. Geciken tekrar cezasız çözülür, sıfırlanmaz.
- 29 Mayıs'tan sonra eklenen soru basamağa girmez, sadece listede durur.
- Son pencere 12 gün. Günde 10 soruyla 120 kart sığar. Fazlaysa önce tekrarda en az bir kez yanlış yapılanlar.
- **Kanıt:** Sınav uzaksa aralık haftalar olmalı. 6 ay sonraki testte en iyi aralık yaklaşık 1 ay. Çok kısa aralık belirgin zararlı, biraz uzun aralık az zararlı. Matematikte aralıklı tekrarın etkisi küçük: g = 0,28 (ders içinde 0,24).
- **Kanıt demiyor ki:** 1/3/7/21'in kendisi en iyisi. Ne doğrulandı ne çürütüldü. Aralıkların büyüyerek mi eşit mi gittiği de fark etmiyor (g = 0,034, anlamsız). Basamağın şekliyle uğraşma.
- **Bizim seçimimiz:** 30, 45 ve 21-10 gün.
- **Veri uyumu:** Eski uygulama 4. doğruda `done:true, next:null` yazar. Bunu bozma. Geç adımları defter kaydına ek alan olarak yaz (ör. `gec:{adim, next}`), eski uygulama bu alanı korur. Geç kontrolde yanlış olursa `done:false, box:0, next: yarın` yaz.
- Kaynak: [Cepeda 2008](https://pubmed.ncbi.nlm.nih.gov/19076480/), [Cepeda 2009](https://pubmed.ncbi.nlm.nih.gov/19439395), [Latimier 2021](https://link.springer.com/10.1007/s10648-020-09572-8), [Murray 2025](https://eprints.whiterose.ac.uk/id/eprint/229807)

### Kural 2. Tekrarı karıştır, konuyu gizle
**Güç: güçlü** (yön), beklenen etki küçük-orta
- **Davranış:** Günlük defter oturumu en çok 10 soru. Ardışık iki soru aynı `grup`tan gelmesin (seçenek varsa). Önce aynı dersin **karışan** konuları yan yana gelsin: permütasyon/kombinasyon/olasılık, iş-enerji/momentum.
- Konu adı, ünite, hata kodu ve not cevap verilene kadar **gizli**. Cevaptan sonra açılır.
- Yeni öğrenilen konu önce kısa tek konu setiyle çalışılır (Kural 4), sonra karışığa girer.
- Oturum sonucunda sabit satır: `Karışık set daha zor gelir. Düşük skor normal.`
- Karışık set başarısı ile konu testi başarısı ayrı gösterilir, kıyaslanmaz.
- **Kanıt:** 54 sınıflık deneyde aynı sorular karışık çözülünce 1 ay sonraki habersiz sınavda %61'e %38 (d = 0,83). Bütün literatürde matematik ortalaması g = 0,34. **Beklentiyi 0,34'e göre kur.** Lise fen derslerinde de karışık kısa sınav 1 ay sonra daha iyi. Öğrenciler karışığı zor bulup az öğrendiğini sanıyor.
- **Sınır:** 7. sınıf öğrencileri. Karışık ödev daha uzun sürmüş olabilir, süre ölçülmedi.
- Kaynak: [Rohrer 2020](https://ies.ed.gov/ncee/wwc/Study/88770), [Brunmair ve Richter 2019](https://pubmed.ncbi.nlm.nih.gov/31556629/), [Sana ve Yan 2022](https://www.psychologicalscience.org/journals/psychological-science/09567976211057507/), [Samani ve Pan 2021](https://www.nature.com/articles/s41539-021-00110-x)

### Kural 3. Fetihte iki aşama: "Fethedildi" ve "Sağlam"
**Güç: orta** (bu düzeni birebir deneyen çalışma yok)
- **Davranış:** Bir test = bir altıgen kuralı **aynen kalır**. Test çözülünce altıgen `Fethedildi`.
- Üstüne ikinci bir işaret gelir: `Sağlam`. Şart: testten **en az 7 gün sonra**, **karışık** bir işte, o konudan **farklı** soruyla doğru. İki ayrı günde 2 doğru gerekir; tek doğru şans olabilir.
- Karışık iş: branş denemesi, TYT/AYT ya da karışık defter oturumu. Branş denemesi zaten karışıktır.
- Uygulama doğruların konusunu bilmez. Bu yüzden `Sağlam` yalnız işaretlenmiş doğruyla verilir. "Sonraki denemede kayıp yok" tek başına yetmez, konu sorulmamış olabilir.
- Aynı konu sonraki denemede yine kaçarsa `Sağlam` kalkar, `Fethedildi` **kalır**. Satır: `Türev yine çıktı. Bir test daha.`
- Sayaç ve koç raporu eski `Fethedildi` sayısını kullanmaya devam eder.
- **Kanıt:** Çalışmanın hemen ardından gelen başarı kalıcılık kanıtı sayılmaz (bizim yorumumuz). Karışık çalışma hem 1 gün hem 30 gün sonra öndeydi. Bir oturumda üst üste çok aynı tip soru çözmek 1 ve 4 hafta sonra fark yaratmadı.
- **Bizim seçimimiz:** 7 gün ve 2 doğru.
- **Veri uyumu:** Deneme kaydına üst düzey alan ekleme, eski uygulama siler. İşaret `mistakes[]` içinde ek alan ya da ayrı bir belge olabilir.
- Kaynak: [Rohrer 2015](https://eric.ed.gov/?id=ED557355), [Rohrer ve Taylor 2006](https://onlinelibrary.wiley.com/doi/abs/10.1002/acp.1266), [Rohrer 2020](https://ies.ed.gov/ncee/wwc/Study/88770)

### Kural 4. Aynı konunun testlerini günlere yay
**Güç: orta**
- **Davranış:** Bir konuda birden çok açık altıgen varsa uygulama günde **en çok 1 test** önerir. Aynı konunun sonraki testi **en az 7 gün** sonra önerilir. Öğrenci isterse yine çözer, engel yok.
- Konu sayfasında soru sayısının yanında `Çalışılan gün: 3` yazar.
- `Bilmiyorum` ya da `Çalışıyorum` olan konu bu sınıra girmez. Yeni konu üst üste çalışılabilir.
- **Kanıt:** Bir matematik dersinde dönemler arası kalıcılığa yalnız soruları zamana yaymak yaradı. Daha çok soru yalnız aynı dönemde ve daha az güvenilir yaradı.
- **Çelişen kanıt:** Benzer bir görevde 235 üniversiteliyle yapılan çalışma aralık etkisi bulmadı. Yön doğru, etki küçük.
- **Bizim seçimimiz:** 1 test ve 7 gün.
- Kaynak: [Lyle 2020](https://ifp.nyu.edu/2019/journal-article-abstracts/s10648-019-09489-x/), [Murray 2025](https://eprints.whiterose.ac.uk/id/eprint/229807), karşı: [Ebersbach 2020](https://doi.org/10.3389/fpsyg.2020.00811)

### Kural 5. Her hata kodunun ayrı bir sonraki adımı olsun
**Güç: K için güçlü. Y için orta. İ, O, Z için zayıf (mantık yürütme)**

| Kod | Sonraki adım |
|---|---|
| K Bilmiyordum | Önce 1-2 **çözümlü örnek**. Sonra kapat, 3-5 benzer soru. Sonra karışık |
| Y Yanlış yöntem | Doğru çözümü oku, kendi yolunla kıyasla. Sonra karışan konulardan karışık set |
| İ İşlem hatası | Konu testi önerme. Aynı soruyu yardımsız yeniden çöz |
| O Yanlış okuma | Konu testi önerme. Aynı soruyu yeniden çöz, istenenin altını çiz |
| Z Süre yetmedi | Süreli kısa set |

- Konudaki gerçek başarı koddan önce gelir. Son 20+ soruda başarı düşükse K gibi davran, yüksekse örneği atla.
- `İ` ya da `O` kodlu soru ilk tekrarda yine yanlışsa **sor**, kendiliğinden değiştirme: `Yine kaçtı. Kod "Bilmiyordum" olsun mu?` Geri alınabilir.
- Kod vermek ilerleme sayılmaz. Soruyu yeniden çözmek sayılır.
- **Kanıt:** Matematikte çözümlü örnek g = 0,48. Az bilene çok yardım, çok bilene az yardım yarıyor (5.924 kişi). Yalnız hata etiketi ya da değerlendirme formu doldurmanın etkisi karışık. Yanlışını ödül karşılığı düzelten fizik öğrencileri aynı sorular finalde gelince daha iyi yaptı.
- Kaynak: [Barbieri 2023](https://link.springer.com/article/10.1007/s10648-023-09745-1), [Tetzlaff 2025](https://d-nb.info/1398457086/34), [Brown 2016](https://eric.ed.gov/?id=EJ1094566), [Soicher ve Gurung 2017](https://journals.sagepub.com/doi/10.1177/1475725716661872)

### Kural 6. Önce dene, sonra çözümü gör, sonra tek satır yaz
**Güç: güçlü** (açıklamalı geri bildirim), tek satır için orta
- **Davranış:** Tekrarda soru **temiz** gelir. Eski çözüm ancak `Doğru çözdüm` / `Yine yanlış` sonrası ya da `Önceki çözüm`e dokununca görünür. `Okudum` düğmesi yok.
- `Yine yanlış` sonrası ekran sadece kırmızı işaretle bitmez: varsa çözüm açılır, altında **isteğe bağlı** tek satır.
  - Y ve O için: `Yanlış adım neydi?`
  - K için sorma, çözümlü örneğe götür.
- Uzun açıklama isteme. Matematikte örneğe eklenen açıklama soruları faydayı azaltmış görünüyor.
- Denemede ve karışık sette cevaplar sonda. K kodlu 3-5 soruluk kısa sette her sorudan sonra çözüm açılabilir.
- Emin olunup yanlış yapılan soru en az 7 gün sonra mutlaka tekrar gelir. Mevcut basamak bunu sağlıyor, ek iş gerekmez.
- **Kanıt:** Bilgisi bol geri bildirim d = 0,99, sadece doğru/yanlış d = 0,46, ödül/ceza d = 0,24 (farklı çalışmaların kıyası, sıraya güven, sayıya değil). Geri bildirimin zamanı neredeyse fark etmiyor (0,002). Kendi yanlışının nedenini düşünmek, yalnız doğru çözüme bakmaktan iyi çıktı (174 öğrenci, kesirler).
- Kaynak: [Wisniewski 2020](https://www.frontiersin.org/articles/10.3389/fpsyg.2019.03087/full), [Fyfe 2021](https://journals.sagepub.com/doi/10.1177/25152459211027575), [Heemsoth ve Heinze 2016](https://eric.ed.gov/?id=EJ1081123), [Butler 2011](https://doi.org/10.3758/s13423-011-0173-y)

### Kural 7. Aynı soruyu çözmek yetmez, benzerini de çözdür
**Güç: orta**
- **Davranış:** 1. ve 2. tekrar aynı soru. 3. tekrardan (7. gün adımı) başlayarak kartta ikinci düğme: `Benzerini çöz`.
- Benzer soru sırayla: aynı `sinav + ders + grup`tan başka bir fotoğraflı yanlış, yoksa `Kitabından bu konudan 1 soru çöz`.
- Aynı soru iki tekrarda çözülemediyse benzerine geçme.
- Benzeri bulunamazsa kart takılmaz, aynı soruyla ilerler. Bittiğinde yazı `Şimdilik sağlam`. En az bir benzer doğruysa `Sağlam`. **"Kalıcı öğrenildi" ve "Öğrenildi" yazma.**
- **Kanıt:** Farklı örneklerle çalışanlar yeni soruda %68, aynı soruyu tekrarlayanlar %53 (jeoloji; tekrar eden çalışma d = 0,53). Matematik işlemlerinde "üç ayrı günde birer doğru" bile küçük kazanç verdi (d = 0,28). Yani üç doğru, ustalık kanıtı değil.
- **Sınır:** Bir çalışmada zayıf öğrenciler farklı soruda görece daha kötüydü. Bu yüzden önce aynı soru.
- Kaynak: [Butler 2017](https://www.researchgate.net/publication/321988375_Retrieving_and_applying_knowledge_to_different_examples_promotes_transfer_of_learning), [Butowska-Buczynska 2024](https://doi.org/10.1073/pnas.2413511121), [Rawson 2020](https://link.springer.com/article/10.1007/s10648-020-09528-y), [Cao ve Carvalho 2026](https://link.springer.com/article/10.1007/s10648-026-10169-w)

### Kural 8. Net farkına hemen anlam yükleme
**Güç: orta** (ÖSYM verisi + bizim hesabımız)
- **Davranış:** İki **tek** deneme arasındaki fark:

| Fark | TYT | AYT Sayısal | Yazı |
|---|---|---|---|
| küçük | 8 netten az | 9 netten az | `Normal oynama` |
| orta | 8-12 | 9-14 | `Belki değişim` |
| büyük | 12'den çok | 14'ten çok | `Muhtemelen gerçek` |

- Son TYT, önceki 5 denemenin ortalamasıyla kıyaslanırsa sınır **±6 net**.
- Yeşil/kırmızı ok yalnız "büyük" satırında. Diğerinde fark gri sayı.
- Seviye çizgisi = **son 5 denemenin düz ortalaması**. 3 denemeden azsa sadece nokta, yazı: `Eğilim için erken`.
- Ders netinde hata payı için formül (D doğru, Y yanlış, k soru):
  `SEM = √( k/(k−1) · k · [ (D + Y/16)/k − ((D − Y/4)/k)² ] )`, fark sınırı `1,8 × SEM`.
  Örnek: 40 soruda 28D 12Y → iki deneme arası 6,6 net normal. 14 soruda 8D 4Y → 4,1 net normal.
- Bu sınırlar **alt sınır**. Yayın zorluğu ve günlük hal içinde değil. Mümkünse aynı yayını kıyasla.
- %80 bandı bu. Gerçek değişim yokken bile 5 kıyastan 1'i sınırı aşar.
- Çok yüksek ya da düşük denemeden sonra: `Sonraki deneme büyük ihtimalle kendi ortalamana yakın gelir.` Plan tek denemeyle değişmez, son 3-5 denemenin toplam yanlışına bakar. Tek tek yanlışlar deftere hemen girer.
- Bir türün ilk 2-3 denemesine `alışma` etiketi.
- **Kanıt:** ÖSYM 2019 raporu: TYT test güvenirlikleri 0,81-0,93. Buradan TYT toplam hata payı yaklaşık **4,4 net**. Raporda hangi katsayının hangi teste ait olduğu okunamadı; bütün eşleşmeler denendi, sonuç 4,1 ile 4,9 arasında kalıyor. AYT için test tablosu bulunamadı, sınırlar yukarıdaki formülden.
- Kaynak: [ÖSYM 2019 YKS raporu](https://dokuman.osym.gov.tr/pdfdokuman/2019/GENEL/yksDegRaporweb03092019.pdf), [net dağılımları](https://www.puanlar.net/yks-degerlendirme-raporu-puan-dagilimlari-net-sayilari/), [binom hata modeli](https://rdrr.io/cran/csemTools/man/csemBinom.html), [Alderman 1981](https://www.ets.org/research/policy_research_reports/publications/report/1981/hvyr.html), [Scharfen 2018](https://www.sciencedirect.com/science/article/abs/pii/S0160289617303276)

### Kural 9. Az soruyla konuya "zayıf" deme
**Güç: orta** (matematik hesabı kesin, eşikler seçim)
- **Davranış:** Konu başarısı denemeler toplanarak hesaplanır. Ham sayı hep görünür: `3/7`.
  - 10'dan az soru: `Veri az`, yüzde yok.
  - 10-19: `Ön işaret`.
  - 20 ve üstü: yüzde ve etiket.
- Uygulama konu bazında **sorulan** soru sayısını bilmez, yalnız kaçanları bilir. Yüzde ancak test sonuçlarından (D/Y/B girilmişse) çıkar. Deneme kaybını yüzde diye gösterme: `Son 5 denemede 4 kayıp` yaz.
- **Hesap:** 4 soruda hata payı ±49 puan, 10'da ±31, 20'de ±22.
- Kaynak: bizim hesabımız, [binom hata modeli](https://rdrr.io/cran/csemTools/man/csemBinom.html)

### Kural 10. Hedef iş sayısı olsun, net değil
**Güç: orta**
- **Davranış:** Ana ilerleme göstergesi `yapılan / planlanan iş`. Örnek: `4/6 ders`, haftalık `5/8 test`. Sayıyı öğrenci koyar, uygulama öneri olarak doldurur.
- Net hedefi isteğe bağlı, Analiz'de durur. Bugün'de görünmez. Uygulama hedefi yükseltmesini **asla istemez**.
- Dakika gizlenmez, ikinci sırada düz sayı olarak durur. Rekor ya da puan yapılmaz.
- **Kanıt:** Yaklaşık 4.000 öğrencide "şu kadar deneme çözeceğim" hedefi iş yapmayı belirgin artırdı. Not etkisi küçük ve sınırda (ortalama +0,07 SS), kazanç çoğunlukla erkeklerde. Not hedefinin etkisi küçük ve anlamsız. Başka bir çalışmada kişinin kendi koyduğu not hedefi biraz işe yaradı (+0,09 SS), yükseltmeye itmek yaramadı. Çalışma süresiyle başarı ilişkisi zayıf (r = 0,12) ama sıfır değil.
- Kaynak: [Clark 2020](https://www.nber.org/papers/w23638), [van Lent ve Souverijn 2020](https://papers.tinbergen.nl/17001.pdf), [çalışma süresi derlemesi](https://papers.iafor.org/submission16755/)

### Kural 11. Kaydı kısa tut ama konuyu mutlaka yaz
**Güç: güçlü** (kaydetmek), konu şartı orta
- **Davranış:** Gün sonu kaydı 1 dakikadan kısa. Önceki değerler **soluk öneri** olarak gelir, dokunup onaylanmadan kaydedilmez.
- Öncelik sırası: kapanan yanlış ve konu > soru > dakika. Kayıttan hemen sonra tek satır ilerleme: `Bugün 3 yanlış kapandı`.
- Haftalık özeti paylaşmayı bir kez açıkça öner, sonra kendiliğinden sorma. Gönderme hep öğrencinin elinde.
- **Kanıt:** İlerlemeyi izlemek hedefe ulaşmayı artırıyor: d = 0,40 (138 çalışma, 19.951 kişi). Yazıya dökülünce ve başkasına gösterilince daha çok. Yalnız davranış kaydeden araçlar (soru, dakika), içeriği de kaydedenlerden zayıf.
- **Bizim seçimimiz:** 1 dakika.
- Kaynak: [Harkin 2016](https://eprints.whiterose.ac.uk/id/eprint/87431/), [Dignath 2023](https://doi.org/10.1007/s10648-023-09718-4)

### Kural 12. Bugün'de en çok 2-3 öneri, son söz öğrencinin
**Güç: orta**
- **Davranış:** Ana ekran = bugünün işi + bir ana düğme. En çok 3 öneri, her birinde tek satır gerekçe ve sayı: `Son 4 denemenin 3'ünde çıktı`.
- Değiştir, küçült, geç: tek dokunuş, neden sorma.
- Enerji 1-2 ise kısa planı **seçenek** olarak sun: `Kısa plan ister misin?` Kendiliğinden küçültme.
- Yazılar konuyu, hatayı ve sonraki işi söyler. Öğrenciyi yargılamaz: "zayıfsın", "geridesin", "harikasın" yok.
- Bir işe götürmeyen grafik ana ekrana girmez.
- **Kanıt:** Seçim hakkı isteği artırıyor (d = 0,30, 41 çalışma). Geri bildirimlerin üçte birinden fazlası performansı **düşürdü**; dikkat işten kişiye kaydıkça etki azalıyor. Gösterge panellerinin başarıya etkisi küçük (g = 0,24), isteğe etkisi görülmedi.
- **Bizim seçimimiz:** 2-3 sayısı ve "önce plan, sonra grafik" düzeni.
- Kaynak: [Kluger ve DeNisi 1996](https://doi.org/10.1037/0033-2909.119.2.254), [Patall 2008](https://doi.org/10.1037/0033-2909.134.2.270), [gösterge paneli derlemesi](https://www.sciencedirect.com/science/article/abs/pii/S1096751626000461)

### Kural 13. Aksayan gün ceza olmasın, gece uzamasın
**Güç: orta** (seri ve uyku), yedek gün zayıf
- **Davranış:** Seri, alev, "seri bozuldu", kırmızı borç sayısı yok. Bunun yerine `Son 7 günde 5 gün`.
- Kaçan ders ertesi gün hatırlatılmaz (mevcut kural). Dönüşte en çok bir günlük normal yük.
- Geciken tekrarlar günde 10 sınırıyla yayılır: `10 soru bugün, 14 soru sonraki günlere kaldı.` Gri, küçük.
- Haftada 2 `yedek gün`, dokunarak kullanılır, kalan sayı görünür.
- İsteğe bağlı yatış saati. Ondan sonra öneri ve hatırlatma çıkmaz, biten gün uzatılmaz.
- **Kanıt:** Bozulan seriyi göstermek sonraki katılımı düşürüyor (7 çalışma, tüketiciler). Karşı kanıt: Peru'da öğrencilerde seri göstermek cesaret kırmadı. Yani zarar olası, kesin değil. Sınırlı yedek hakkı olan hedeflerde insanlar daha çok devam etti (adım sayma, ücretli işler). 15-18 yaşta 5 saatlik gecelerden sonra öğrenilen bilgi 6 hafta sonra bile daha az kaldı.
- Kaynak: [Silverman ve Barasch 2023](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb), [Peru deneyi 2025](https://www.nber.org/papers/w34173), [Sharif ve Shu 2021](https://ideas.repec.org/a/eee/jobhdp/v163y2021icp17-29.html), [Cousins 2019](https://www.jahonline.org/article/S1054-139X(19)30251-4/fulltext)

### Kural 14. Boş mu, işaretle mi: tek kart
**Güç: güçlü** (hesap kesin), etkisi küçük
- **Davranış:** Sabit kart: `Bir şıkkı kesin elediysen işaretle. Hiç fikrin yoksa boş bırak, vakit harcama.`
- Beklenen net: 5 şık 0 · 4 şık +0,06 · 3 şık +0,17 · 2 şık +0,375.
- Boş ve yanlış ayrı sayılır, ayrı gösterilir. Bilgi eksiği her zaman tahmin taktiğinden önce gelir.
- `Eledim` etiketi yapılırsa kişisel sonuç **40-50 işaretten** önce gösterilmez. 20 işarette şans payı çok yüksek.
- "4,75 net kaybettin" yazma. Net, doğrulardan yukarı doğru gösterilir.
- **Kanıt:** Bir şıkkı eleyebilen tahmin etmeli. ÖSS verisinde risk davranışının puana etkisi küçük. "Kaybettin" dili boş bırakmayı %18-20 azalttı ama puanı artırmadı.
- Kaynak: [Frary 1988](https://onlinelibrary.wiley.com/doi/abs/10.1111/j.1745-3992.1988.tb00434.x), [Akyol 2022](https://www.nber.org/papers/w22401), [Balart 2022](https://link.springer.com/article/10.1007/s10683-022-09748-9)

---

## 2. Bugünkü uygulama ve v2 planı kanıta göre nerede?

### Desteklenen, kalsın
| Özellik | Neden |
|---|---|
| Yanlış defteri, aralıklı tekrar | Kural 1. Etki küçük ama düzenli |
| Kalemle yeniden çözme | Kural 6. Okumak değil çözmek |
| Hata kodu | Kural 5. Ama yalnız sonraki adımı başlatırsa |
| Fetihte her yanlışa test | Konu testi çözmek öğretiyor (kısa sınavlar g = 0,50, 222 çalışma). İlk adım olarak doğru |
| "Bilmiyorum" konularının Fetihe girmemesi | Bilinmeyen konuda önce ders ve örnek gerekir |
| Branş denemeleri | Bir ders içinde hazır karışık çalışma |
| Her gün gelen plan, ders tiki | Kural 10: iş hedefi |
| Kaçan dersi hatırlatmama | Kural 13 |
| Problemleri türüyle tutma | Karışan türleri ayırt etmek için gerekli |
| Ajanda ve haftalık özet | Kural 11 |
| Planda puan, rozet, sıralama tahmini olmaması | Bölüm 3 |

### Çelişen, değişsin
| Şu an | Sorun | Yapılacak |
|---|---|---|
| Defter 4. doğruda biter (32. gün), "kalıcı öğrenildi" yazar | Haziran'a 5 ay tekrar yok | Kural 1 ve 7 |
| Tekrar kartında eski çözüm sorunun üstünde görünür | Cevabı görerek tekrar | Kural 6 (v2 planı da düzeltiyor) |
| Tekrar kartında konu, kod ve not baştan görünür | Yöntem seçme işi kayboluyor | Kural 2 |
| Tekrarlar yalnız tarihe göre sıralı | Aynı konu üst üste gelebilir | Kural 2 |
| Bir test = bitti | Kalıcı mı bilinmiyor | Kural 3 |
| `Son TYT … öncekinden X yukarı/aşağı`, renkli fark | Çoğu fark gürültü | Kural 8 |
| Ders tablosunda "Son değişim" | Ders bazında gürültü daha da büyük | Kural 8 formülü |
| `suggest()` içinde 15 elle yazılmış cümle | Gerekçeler eskiyor, veriye bağlı değil | Kural 12 |
| Eğer-o zaman örneği saat/yer kalıbı | Zayıf biçim | Aşağıdaki not |

### v2 planında (urun.md) gözden geçirilecek 7 yer
1. **Seviye `.5/.3/.2`:** Hata payı ±2,7 net. Son 5 düz ortalama ±2,0. Düz ortalamaya geç.
2. **`oynama = max(2, …)`:** Taban 2 net çok dar. Tek TYT için taban **6**, AYT için **7** olsun.
3. **Ders değişimini "1 netin altı gizli" ile göstermek:** 40 soruluk derste 6 net bile normal. Kural 8 formülünü kullan. `Fizik +2,3` manşet olmaz.
4. **`Hedefi geçtin. Yeni hedef koy.`:** Yükseltmeye itiyor. `Hedefi geçtin.` yeter.
5. **`Hızın yetiyor / yetmiyor`:** 4-6 denemelik eğim bunu taşımaz. En az 6 deneme ve 42 gün yoksa gösterme (bizim eşiğimiz). Gösterirken `Tahmin` de.
6. **`Testten önce 1,2 · sonra 0,5`:** Kötü bir denemeden sonra düzelme kendiliğinden de olur. Altına `Kendiliğinden de değişebilir` yaz.
7. **Defterde `KEEP exactly`:** İlk 4 adım aynen kalabilir. Geç kontrol ek alanla gelir, eski uygulama bozulmaz.

`İşlem ve okuma hatası olmasa 93,5` satırı: tahmin olduğunu belli et, kodlar öğrencinin kendi yorumu.

### Küçük notlar
- **Eğer-o zaman kartı (zayıf-orta):** Günde bir kart. Kalıp: `Eğer [bugün beni en çok ne engeller] olursa, [tek iş] yaparım.` Saat/yer de kabul. Ortalama etki d = 0,36, düzeltilince 0,15'e kadar iniyor. Fayda vaat etme. [Sheeran 2024](https://doi.org/10.1080/10463283.2024.2334563)
- **Zamanlayıcı:** Süreye değil işe göre. Mola önerisi ertelenebilir. Denemeyi bölme.
- **Süre tahmini:** Boş alan verme. Kendi geçmiş ortancasını göster. Tahmini daha doğru yapmaz, aşırı dolu planı fark ettirir.
- **Deneme sonrası:** Hata analizinden önce 20-30 dakika mola öner. Bu pratik bir seçim.
- **Deneme sayısı:** Fazla deneme çözmenin katkısı belirsiz (genel hazırlık etkisi g = 0,26). `Önce hataları kodla` diye öner, yeni denemeyi kilitleme.
- **Uyku kaydı:** Yapılırsa isteğe bağlı, 7 günlük ortalama, puansız.
- **Kaygı:** Puan ya da test yok. Sıkıntı sürerse tek satır: rehber öğretmenle konuş.

---

## 3. Yapma listesi

| Fikir | Neden |
|---|---|
| Günlük seri, alev, "serin bozuldu" | Bozulunca katılım düşebiliyor. Sıradan hatırlatmadan daha çok öğrettiği gösterilmedi |
| XP, seviye, rozet, sandık | Bir küçük çalışmada (71 öğrenci) istek ve dolaylı olarak final notu düştü. Genelde küçük öğrenme faydası var ama istek etkisi kırılgan. İhtiyat kararı |
| Fetihe yeni efekt ekleyerek ilgiyi tutma | Oyun etkisi 4. haftadan sonra iniyor, sonra kısmen dönüyor. Fetihi 10-12. haftadan önce yargılama |
| Zorunlu Pomodoro, "bilimsel en iyi süre" | Hiçbir mola düzeni üstün çıkmadı. Yeni çalışmada kendi seçtiği molayla his daha iyi, öğrenme aynı |
| Günün en verimli saati motoru | Saat etkisi çok küçük (saatte -%0,9 SS). Kişisel veri dersle karışır |
| SM-2 ya da FSRS ile soru zamanlama | FSRS bilgi kartında tahmini iyi yapıyor, daha çok öğrettiği gösterilmedi. Çok adımlı soruda veri az. Basit basamak yeter |
| Çok sayıda bildirim, motivasyon mesajı | 9.000+ ve 25.000 öğrencilik denemelerde nota etki yok. Günde en çok 1, saatini öğrenci seçer |
| Uzun yansıtma formu, deneme sonrası anket | Sonuçlar karışık, yük kesin |
| Haziran net/puan/sıralama tahmini | Tek deneme gürültüsü çok yüksek |
| "Son bölümde yoruluyorsun" analizi | TYT'de sıra dersle karışık. Bu veriden çıkmaz |
| "İlk cevabın doğrudur" kuralı | Değişikliklerin %51'i yanlıştan doğruya, %25'i tersi. Ama gözlem verisi. Yazılacaksa: `Yeni bir gerekçen varsa değiştir` |
| Turlama için "kanıtlandı" demek | Doğrudan çalışma bulunamadı. Yalnız isteğe bağlı taktik |
| Kaygı için sınav öncesi yazı yazdırma | Derlemede etki çok küçük (r = 0,09) |
| Genel "dikkatsizlik yüzdesi" | Güvenilir kaynak yok |
| Biyoloji ve ezber bilgide karıştırmaya kesin fayda demek | Kelime öğrenmede karıştırma ters etki yaptı (g = -0,39) |

---

## 4. Kaynaklar ve ne okundu

**Ö** = arama sonucunda özet ya da özet alıntısı. **G** = arama sonucunda metin içi alıntı. **İ** = ikinci el kaynak. **S** = sayfa açıldı. ✓ = yazarken yeniden arandı, temel bilgi doğrulandı.

### Tekrar ve kalıcılık
| Kaynak | Okunan | Not |
|---|---|---|
| Cepeda, Vul, Rohrer, Wixted, Pashler 2008, *Psychological Science* 19(11), [DOI](https://doi.org/10.1111/j.1467-9280.2008.02209.x) | Ö, G | 1.350+ kişi. Bilgi öğrenme, tek tekrar |
| Cepeda ve ark. 2009, *Experimental Psychology* 56(4), [DOI](https://doi.org/10.1027/1618-3169.56.4.236) | Ö, G ✓ | 6 aylık test ve "yaklaşık 1 ay" bulundu. "28 gün, %151" ilk kontrolde vardı, ikinci aramada çıkmadı; bu yüzden yukarıda kullanılmadı |
| Latimier, Peyre, Ramus 2021, *Educ. Psych. Review* 33, [DOI](https://doi.org/10.1007/s10648-020-09572-8) | Ö, İ | 29 çalışma |
| Murray, Horner, Göbel 2025, *Educ. Psych. Review* 37:75, [DOI](https://doi.org/10.1007/s10648-025-10035-1) | Ö ✓ | Matematik. "Test mi, yeniden okuma mı" sayısı kaynaklarda farklı (0,18 / 0,22), ikisinde de güven aralığı sıfırı kesiyor. Kullanılmadı |
| Lyle ve ark. 2020, *Educ. Psych. Review* 32, [DOI](https://doi.org/10.1007/s10648-019-09489-x) | Ö | Mühendislik öğrencileri, tek ders |
| Rohrer, Taylor 2006, *Applied Cognitive Psychology* 20, [DOI](https://doi.org/10.1002/acp.1266) | Ö, İ | 216 üniversiteli, tek konu |
| Ebersbach, Barzagar Nazari 2020, *Frontiers in Psychology* 11, [DOI](https://doi.org/10.3389/fpsyg.2020.00811) | Ö, İ | Karşı kanıt: etki yok |
| Rawson, Dunlosky, Janes 2020, *Educ. Psych. Review* 32, [DOI](https://doi.org/10.1007/s10648-020-09528-y) | Ö, İ | d = 0,28 ikinci el |
| Yang ve ark. 2021, *Psychological Bulletin* 147(4), [DOI](https://doi.org/10.1037/bul0000309) | Ö | 222 çalışma, 48.478 öğrenci |
| FSRS karşılaştırması, [GitHub](https://github.com/open-spaced-repetition/srs-benchmark/blob/45f61b2182c27da83839383ec3b044fa5ae27b47/README.md) | **S** | Kendi topluluğunun ölçümü, hakemsiz |

### Problem çözme
| Kaynak | Okunan | Not |
|---|---|---|
| Rohrer, Dedrick, Hartwig, Cheung 2020, *J. Educ. Psychology* 112(1), [WWC](https://ies.ed.gov/ncee/wwc/Study/88770) | Ö, G ✓ | 787 öğrenci, 7. sınıf |
| Rohrer, Dedrick, Stershic 2015, *J. Educ. Psychology* 107(3), [ERIC](https://eric.ed.gov/?id=ED557355) | Ö | 126 öğrenci. "Fark zamanla büyür" kesin değil |
| Brunmair, Richter 2019, *Psychological Bulletin*, [DOI](https://doi.org/10.1037/bul0000209) | Ö | 59 çalışma |
| Sana, Yan 2022, *Psychological Science* 33(5), [DOI](https://doi.org/10.1177/09567976211057507) | Ö, İ ✓ | 155 lise öğrencisi, 8 sınıf |
| Samani, Pan 2021, *npj Science of Learning* 6:32, [DOI](https://doi.org/10.1038/s41539-021-00110-x) | Ö | Üniversite fiziği |
| Barbieri ve ark. 2023, *Educ. Psych. Review* 35, [DOI](https://doi.org/10.1007/s10648-023-09745-1) | Ö ✓ | Çalışmalar arası fark çok yüksek |
| Tetzlaff ve ark. 2025, *Learning and Instruction* 98, [PDF](https://d-nb.info/1398457086/34) | Ö, İ ✓ | Yön doğrulandı, tekil etki sayıları ikinci el, yazılmadı |
| Butler ve ark. 2017, *J. Exp. Psych.: Applied* 23, [DOI](https://doi.org/10.1037/xap0000142) | Ö, İ | %68 / %53 ikinci el |
| Butowska-Buczynska ve ark. 2024, *PNAS* 121(44), [DOI](https://doi.org/10.1073/pnas.2413511121) | Ö | Aynı malzemeyle tekrar |
| Cao, Carvalho 2026, *Educ. Psych. Review* 38:71, [DOI](https://doi.org/10.1007/s10648-026-10169-w) | Ö, İ | Etki büyüklüğü görülmedi |
| Foss, Pirozzolo, Kulesz 2023, *Learning and Instruction* 88, [sayfa](https://www.sciencedirect.com/science/article/abs/pii/S0959475223000762) | Ö | Zayıf öğrenci sınırı |
| Heemsoth, Heinze 2016, *J. Experimental Education* 84(1), [ERIC](https://eric.ed.gov/?id=EJ1081123) | Ö, G | 174 öğrenci |
| Brown, Mason, Singh 2016, *Phys. Rev. PER* 12, [ERIC](https://eric.ed.gov/?id=EJ1094566) | Ö | Aynı sorularla ölçüldü |
| Soicher, Gurung 2017, *Psych. Learning & Teaching* 16(1), [DOI](https://doi.org/10.1177/1475725716661872) | Ö, G | 86 öğrenci, etki yok |
| Wisniewski, Zierer, Hattie 2020, *Frontiers in Psychology* 10, [DOI](https://doi.org/10.3389/fpsyg.2019.03087) | Ö, G | 435 çalışma |
| Fyfe ve ark. 2021, *AMPPS*, [DOI](https://doi.org/10.1177/25152459211027575) | Ö | 38 üniversite sınıfı |
| Butler, Fazio, Marsh 2011, *Psychon. Bull. Rev.* 18(6), [DOI](https://doi.org/10.3758/s13423-011-0173-y) | Ö ✓ | Emin olunan yanlış unutulunca geri geliyor |

### Plan ve alışkanlık
| Kaynak | Okunan | Not |
|---|---|---|
| Clark, Gill, Prowse, Rush 2020, *Rev. Econ. Statistics* 102(4), [NBER](https://www.nber.org/papers/w23638) | Ö, G ✓ | Sayılar çalışma metninden |
| van Lent, Souverijn 2020, *J. Behav. Exp. Economics* 87, [çalışma metni](https://papers.tinbergen.nl/17001.pdf) | Ö | 1.092 öğrenci |
| Sheeran, Listrom, Gollwitzer 2024, *Eur. Rev. Soc. Psych.* 36(1), [DOI](https://doi.org/10.1080/10463283.2024.2334563) | Ö, İ | 0,36 ve 0,15 ikinci el |
| Harkin ve ark. 2016, *Psychological Bulletin* 142(2), [DOI](https://doi.org/10.1037/bul0000025) | Ö, G ✓ | |
| Dignath ve ark. 2023, *Educ. Psych. Review* 35:62, [DOI](https://doi.org/10.1007/s10648-023-09718-4) | Ö, G | Uzun kullanımda etki küçülüyor |
| Oreopoulos ve ark. 2022, *J. Human Resources* 57(1), [sayfa](https://jhr.uwpress.org/content/57/1/1); Oreopoulos, Petronijevic 2019, [NBER](https://www.nber.org/papers/w26059) | Ö, G | Hatırlatma ve planlama aracı: nota etki yok |
| Çalışma süresi derlemesi 2015, [IAFOR](https://papers.iafor.org/submission16755/) | Ö | Konferans bildirisi, 49 çalışma |
| Buehler, Griffin, Ross 1994, *JPSP* 67(3), [DOI](https://doi.org/10.1037/0022-3514.67.3.366) | Ö, İ | Süre tahmini |
| Biwer ve ark. 2023, *BJEP*, [DOI](https://doi.org/10.1111/bjep.12593); Smits ve ark. 2025, [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12292963/); Goksu ve ark. 2026, [DOI](https://doi.org/10.3390/bs16071158) | Ö, G | Mola düzenleri |
| Sievertsen, Gino, Piovesan 2016, *PNAS* 113, [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC4790980/) | Ö | Saat ve mola etkisi |
| Cousins, Wong, Chee 2019, *J. Adolescent Health* 65(4), [sayfa](https://www.jahonline.org/article/S1054-139X(19)30251-4/fulltext) | Ö, G | Küçük laboratuvar çalışması |
| Sharif, Shu 2021, *OBHDP* 163, [sayfa](https://ideas.repec.org/a/eee/jobhdp/v163y2021icp17-29.html) | Ö | Ders çalışma değil |

### Sınav ve ölçme
| Kaynak | Okunan | Not |
|---|---|---|
| ÖSYM 2019-YKS Değerlendirme Raporu, [PDF](https://dokuman.osym.gov.tr/pdfdokuman/2019/GENEL/yksDegRaporweb03092019.pdf) | G ✓ | 0,81-0,93 aralığı doğrulandı. Test eşleşmesi okunamadı |
| Net ortalama ve sapmaları, [puanlar.net](https://www.puanlar.net/yks-degerlendirme-raporu-puan-dagilimlari-net-sayilari/) | G, İ | |
| Binom hata modeli, [csemTools](https://rdrr.io/cran/csemTools/man/csemBinom.html) | G | Boşlu net formülü bizim türetmemiz |
| Alderman 1981, ETS, [sayfa](https://www.ets.org/research/policy_research_reports/publications/report/1981/hvyr.html) | Ö | SAT, eski veri |
| Scharfen, Peters, Holling 2018, *Intelligence* 67, [sayfa](https://www.sciencedirect.com/science/article/abs/pii/S0160289617303276) | Ö, İ | Zekâ testleri |
| Hao ve ark. 2025, *Rev. Educ. Research*, [DOI](https://doi.org/10.3102/00346543251360775) | Ö | 28 deney |
| Frary 1988, *EM:IP*, [sayfa](https://onlinelibrary.wiley.com/doi/abs/10.1111/j.1745-3992.1988.tb00434.x) | G | |
| Akyol, Key, Krishna 2022, *Annals Econ. Stat.* 147, [NBER](https://www.nber.org/papers/w22401) | Ö, G | Eski ÖSS verisi |
| Kruger, Wirtz, Miller 2005, *JPSP* 88(5), [PubMed](https://pubmed.ncbi.nlm.nih.gov/15898871/) | Ö | Cevap değiştirme, gözlem |
| Reyes 2023, [arXiv](https://arxiv.org/abs/2301.02575) | Ö, G | Brezilya, çalışma metni |
| Tek oturumluk yazma derlemesi, [sayfa](https://www.researchgate.net/publication/395662800_Single-session_expressive_writing_interventions_for_test_anxiety_a_meta-analysis) | Ö | Yazar ve dergi görülmedi |

### Tasarım ve istek
| Kaynak | Okunan | Not |
|---|---|---|
| Kluger, DeNisi 1996, *Psychological Bulletin* 119(2), [DOI](https://doi.org/10.1037/0033-2909.119.2.254) | Ö | 607 etki |
| Gestiardi, Yuniawatika 2026, *Internet and Higher Education* 72, [sayfa](https://www.sciencedirect.com/science/article/abs/pii/S1096751626000461) | Ö | Tek bir panel hiç yaramayabilir |
| Patall, Cooper, Robinson 2008, *Psychological Bulletin* 134(2), [DOI](https://doi.org/10.1037/0033-2909.134.2.270) | Ö, G | |
| Sailer, Homner 2020, *Educ. Psych. Review* 32, [DOI](https://doi.org/10.1007/s10648-019-09498-w) | Ö, G | Oyunlaştırma, öğrenme g = 0,49 |
| Hanus, Fox 2015, *Computers & Education* 80, [DOI](https://doi.org/10.1016/j.compedu.2014.08.019) | Ö | 71 öğrenci. Düzeltme yayını var, içeriği görülmedi |
| Rodrigues ve ark. 2022, *IJETHE* 19:13, [DOI](https://doi.org/10.1186/s41239-021-00314-6) | Ö, G | 756 öğrenci |
| Silverman, Barasch 2023, *J. Consumer Research* 49(6), [sayfa](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb) | Ö | Tüketiciler |
| Aulagnon ve ark. 2025, [NBER](https://www.nber.org/papers/w34173) | Ö, G | Peru, 4-6. sınıf |
| Balart, Ezquerra, Hernandez-Arenaz 2022, *Experimental Economics* 25(4), [DOI](https://doi.org/10.1007/s10683-022-09748-9) | Ö | Düzeltme yayını var, içeriği görülmedi |

**Hesaplar bizim:** TYT 4,4 net hata payı, 8/12 ve 9/14 sınırları, ±6, konu yüzdesi payları, tahmin tablosu, tekrar takvimi.
