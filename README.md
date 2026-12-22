# Dilekçeler Teatisi – Takip Paneli

Mahkeme kalemleri ve hukuk büroları için dilekçe teatisi, cevap süreleri ve ön inceleme takibi yapan, bağımlılıksız ve çevrimdışı çalışan bir web uygulaması.

**Yazar:** [hasmetdurak](https://github.com/hasmetdurak)  
**Depo:** [github.com/hasmetdurak/teati](https://github.com/hasmetdurak/teati)

## Özellikler

- **Takip görünümleri:** Tüm dosyalar, Teati devam, Teati bitti – uyarı, Ön inceleme yaklaşan, Ön inceleme planlandı, Tarihi geçen, Yapıldı ve Takvim.
- **Dosya yönetimi:** Yeni dosya ekleme, satıra tıklayarak düzenleme, doğrulama ve iki adımlı silme.
- **Teati adımları:** Asıl, karşı ve birleşen dosyalar için cevap dilekçesi, cevaba cevap ve ikinci cevap tebliğ tarihleri; tebliğ tarihine göre süre sonu hesabı.
- **HMK süre motoru:** 14 günlük cevap süresi; hafta sonu ve resmî tatil uzaması; adli tatilde (20 Temmuz–31 Ağustos) sürenin 7 Eylül’e uzaması; arefe günü (13:00’ten sonra tatil) uyarısı; basit yargılamada 2. ve 3. adımların kilitlenmesi.
- **Dava türü ve usul:** Dosya başına dava türü, yargılama usulü (yazılı/basit) ve adli tatil uygulanıp uygulanmayacağı; dava türü seçimine göre otomatik öneri.
- **Ön inceleme takibi:** Ön inceleme tarihi ve durumu; yaklaşan, planlanan ve tarihi geçen dosyaların otomatik ayrılması.
- **Bildirimler:** Sabah açılışta bugün ön incelemesi yapılacak dosyaların bildirimi; 17:00 sonrası ön incelemesi geçen ve “Yapıldı” işaretlenmemiş dosyalar için kalıcı kritik uyarı kartı ve masaüstü bildirimi. Bildirim izni ve test düğmeleri Ayarlar’dadır.
- **Takvim:** Ay bazında teati yoğunluğu; güne tıklayınca o günün dosyalarını listeleme.
- **Arama:** Esas no, taraflar, konu ve diğer alanlarda anlık arama.
- **İçe aktarma:** Excel (.xlsx/.xls) ve CSV dosyalarından şablon eşleme, önizleme, sayfa seçimi; mevcut dosyaları atla veya güncelle. UYAP çok satırlı rapor biçimi otomatik tanınır.
- **Dışa aktarma ve yedek:** Excel, CSV ve JSON yedeği indirme; JSON yedeğinden geri yükleme; örnek verileri sıfırlama. Düzenli yedek alınmadıysa JSON yedeği hatırlatıcı bandı gösterilir.
- **Ayarlar:** Mahkeme kalemi / hukuk bürosu modu, kurum ve kullanıcı bilgileri, Sistem / Açık / Koyu tema, masaüstü bildirim izni ve testi.
- **Arayüz:** Sabit tablo başlığı, mobil uyumlu menü ve alt gezinme çubuğu, yazdırma desteği.

## Hızlı Kullanım

- **Tek tıkla tarayıcıda aç (kurulum yok):** [hasmetdurak.github.io/teati](https://hasmetdurak.github.io/teati/)
- **Tek tıkla bilgisayara indir:** [teati.zip (son sürüm)](https://github.com/hasmetdurak/teati/releases/latest/download/teati.zip) — indirdiğiniz ZIP'i bir klasöre çıkarın ve `Baslat.cmd` dosyasına çift tıklayın.

## Kurulum ve Çalıştırma

Kurulum veya derleme adımı yoktur; harici npm paketi kullanılmaz. SheetJS (`vendor/xlsx.full.min.js`) depoya dahildir.

### Windows (önerilen)

İndirdiğiniz ZIP'i bir klasöre çıkarın (içinden çalıştırmayın). Klasördeki `Baslat.cmd` dosyasına çift tıklayın. Node.js kuruluysa yerel sunucu başlar ve tarayıcıda açılır; kurulu değilse `index.html` doğrudan açılır.

### Terminal

```powershell
node server.js
```

Varsayılan adres: `http://localhost:4173/`. Farklı port için `PORT` ortam değişkenini kullanın:

```powershell
$env:PORT=5000; node server.js
```

Tarayıcının otomatik açılmaması için `--no-open` veya `TEATI_NO_OPEN=1` kullanın.

### Doğrudan dosyadan

`index.html` tarayıcıda çift tıklanarak da açılabilir. Excel içe/dışa aktarma özellikleri için yerel sunucu önerilir.

## Verilerin Saklanması

Tüm veriler yalnızca kullanılan tarayıcıda (`localStorage`) saklanır; hiçbir sunucuya veya dış servise gönderilmez.

- Dosya verisi: `teati.v1.data`
- Tema tercihi: `teati.v1.theme`
- Bildirim ve yedek hatırlatıcı durumu: `teati.v1.notified.morning`, `teati.v1.notified.evening`, `teati.v1.lastBackup`, `teati.v1.backup.dismissed`

Tarayıcı verilerini temizlemek kayıtlı dosyaları ve bildirim/yedek hatırlatıcı durumunu da siler. Önemli veriler için düzenli olarak **Dışa aktar / yedek → JSON yedeği** indirmeniz önerilir; panel yedek alınmadıysa veya son yedek 7 günden eskiyse üstte hatırlatıcı gösterir.

Çevrimiçi sürüm (`hasmetdurak.github.io/teati`) ile bilgisayara indirilen sürüm farklı tarayıcı adreslerinde çalıştığı için verileri ayrı saklar. İki sürüm arasında veri taşımak için JSON yedeğini kullanın.

## Kullanım

1. İlk açılışta 100 örnek dosya yüklenir. Kendi verilerinizle başlamak için **Ayarlar → Veriler** bölümünden örnek verileri sıfırlayabilir veya kendi dosyalarınızı içe aktarabilirsiniz.
2. **Yeni dosya** ile kayıt ekleyin; tablodaki bir satıra tıklayarak düzenleyin. Dosya formunda dava türünü seçtiğinizde yargılama usulü ve adli tatil alanları önerilen değerlerle güncellenir; basit yargılamada 2. ve 3. adımlar kilitlenir.
3. Bir dosyadaki teati adımlarını (Asıl, karşı, birleşen) modal içinde yönetin. Adım durumları ve tebliğ tarihleri süre sonu, arefe ve ön inceleme uyarılarını besler.
4. **İçe aktar** ekranından Excel/CSV şablonunu indirip doldurun veya UYAP raporunu doğrudan yükleyin; dosyayı önizleyip içe aktarın.
5. **Dışa aktar / yedek** ekranından Excel, CSV veya JSON yedeği indirin.
6. **Ayarlar** ekranından kullanım modunu, kurum bilgilerinizi, temayı ve masaüstü bildirim iznini yönetin. Bildirimler için tarayıcı izni gerekir; izin verildiyse sabah ön inceleme listesi ve 17:00 sonrası kritik dosyalar masaüstü bildirimi olarak da gösterilir.

`Esc` tuşu açık olan modalı kapatır.

## İçe Aktarma Biçimi

İçe aktarma ekranındaki **Şablon indir** düğmeleriyle CSV veya Excel şablonu indirebilirsiniz. Zorunlu alanlar: yıl, esas numarası ve temel dosya bilgileri. Karşı ve birleşen dosyalar için ek satırlar aynı dosya altında birleştirilir. Başlık eşleme büyük/küçük harf ve Türkçe karakter farklarını tolere eder.

### UYAP raporu

UYAP’tan alınan çok satırlı dosya listesi doğrudan yüklenebilir. İlk satırlarda `Dosya No` ve `Kayıt/Tebliğ Bilgisi` başlıkları bulunmalıdır. `Dosya No` dolu olan satırlar yeni dosyayı başlatır; altındaki boş dosya numaralı satırlar aynı dosyanın tarafları ve dilekçe kayıtlarıdır.

- `Dava Türü` sütunu dava türü sözlüğüyle eşleştirilir.
- `DAVACI`, `DAVALI`, `DAVACI-KARŞI DAVALI`, `DAVALI-KARŞI DAVACI`, `TALEP EDEN` ve `VELİ` sıfatları ilgili taraf alanlarına yazılır; davalı bilgisi yoksa alan `Hasımsız` olarak doldurulur.
- `Dava Dilekçesi`, `Cevap Dilekçesi`, `Cevaba Cevap`, `2. Cevap`, `Delil Dilekçesi`, `Beyan Dilekçesi` ve `Karşı Dava Dilekçesi` kayıt/tebliğ tarihleri adım durumlarına ve süre hesabına aktarılır.
- Karşı dava ve birleşen dosya satırları otomatik oluşturulur; `Anlaşmalı` veya `Hasımsız` dosyalarda adımlar `Yok` olarak işaretlenir.

## Testler

```powershell
npm test
```

`tests/run.js` bağımlılıksız olarak şunları doğrular: örnek veri dağılımı, şablon CSV ayrıştırma, atla/güncelle mantığı ve UYAP çok satırlı rapor aktarımı, depolama/yedekleme/bildirim hatırlatıcı durumu, HMK adli tatil–arefe–basit usul süre hesabı, dava türü sözlüğü ve bildirim listeleri, CSV dışa→içe aktarma turu, XLSX yazma/okuma, arayüz yardımcıları, uygulama modülünün yüklenmesi, dosya referansları ve yerel sunucu davranışları.

## Proje Yapısı

```text
teati/
├─ Baslat.cmd          Windows hızlı başlatıcı
├─ index.html          Uygulama giriş noktası
├─ server.js           Bağımlılıksız yerel statik sunucu
├─ package.json        Script ve yazar bilgisi
├─ css/
│  └─ app.css          Tüm arayüz stilleri (tema, mobil, yazdırma)
├─ js/
│  ├─ core.js          HMK süre motoru, dava türü sözlüğü, alanlar ve ön inceleme hesapları
│  ├─ mock.js          Örnek veri üretimi
│  ├─ store.js         localStorage, ayarlar, yedek ve bildirim hatırlatıcı yönetimi
│  ├─ import.js        Excel/CSV ve UYAP içe/dışa aktarma, başlık eşleme
│  ├─ ui.js            Tablo, takvim, arefe işareti ve açıklama bileşenleri
│  └─ app.js           Uygulama denetleyicisi, modallar, bildirimler ve olaylar
├─ tests/
│  └─ run.js           Node tabanlı test paketi
└─ vendor/
   └─ xlsx.full.min.js SheetJS 0.18.5 (çevrimdışı Excel desteği)
```

## Teknolojiler

- Saf HTML, CSS ve JavaScript (çerçeve kullanılmaz)
- Node.js yerleşik modülleriyle statik sunucu
- SheetJS 0.18.5 (Excel okuma/yazma)
- `localStorage` ile çevrimdışı veri saklama

## Yazar

**hasmetdurak** — [github.com/hasmetdurak](https://github.com/hasmetdurak)

Bu proje, dilekçe teatisi ve ön inceleme süreçlerini tek ekrandan takip etmek için geliştirilmiştir.
