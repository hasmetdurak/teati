# Dilekçeler Teatisi – Takip Paneli

Mahkeme kalemleri ve hukuk büroları için dilekçe teatisi, cevap süreleri ve ön inceleme takibi yapan, bağımlılıksız ve çevrimdışı çalışan bir web uygulaması.

**Yazar:** [hasmetdurak](https://github.com/hasmetdurak)  
**Depo:** [github.com/hasmetdurak/teati](https://github.com/hasmetdurak/teati)

## Özellikler

- **Takip görünümleri:** Tüm dosyalar, Teati devam, Teati bitti – uyarı, Ön inceleme yaklaşan, Ön inceleme planlandı, Tarihi geçen, Yapıldı ve Takvim.
- **Dosya yönetimi:** Yeni dosya ekleme, satıra tıklayarak düzenleme, doğrulama ve iki adımlı silme.
- **Teati adımları:** Asıl, karşı ve birleşen dosyalar için cevap dilekçesi, cevaba cevap ve ikinci cevap tebliğ tarihleri; tebliğ tarihine göre süre sonu hesabı.
- **Ön inceleme takibi:** Ön inceleme tarihi ve durumu; yaklaşan, planlanan ve tarihi geçen dosyaların otomatik ayrılması.
- **Takvim:** Ay bazında teati yoğunluğu; güne tıklayınca o günün dosyalarını listeleme.
- **Arama:** Esas no, taraflar, konu ve diğer alanlarda anlık arama.
- **İçe aktarma:** Excel (.xlsx/.xls) ve CSV dosyalarından şablon eşleme, önizleme, sayfa seçimi; mevcut dosyaları atla veya güncelle.
- **Dışa aktarma ve yedek:** Excel, CSV ve JSON yedeği indirme; JSON yedeğinden geri yükleme; örnek verileri sıfırlama.
- **Ayarlar:** Mahkeme kalemi / hukuk bürosu modu, kurum ve kullanıcı bilgileri, Sistem / Açık / Koyu tema.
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

Tarayıcı verilerini temizlemek kayıtlı dosyaları da siler. Önemli veriler için düzenli olarak **Dışa aktar / yedek → JSON yedeği** indirmeniz önerilir.

Çevrimiçi sürüm (`hasmetdurak.github.io/teati`) ile bilgisayara indirilen sürüm farklı tarayıcı adreslerinde çalıştığı için verileri ayrı saklar. İki sürüm arasında veri taşımak için JSON yedeğini kullanın.

## Kullanım

1. İlk açılışta 100 örnek dosya yüklenir. Kendi verilerinizle başlamak için **Ayarlar → Veriler** bölümünden örnek verileri sıfırlayabilir veya kendi dosyalarınızı içe aktarabilirsiniz.
2. **Yeni dosya** ile kayıt ekleyin; tablodaki bir satıra tıklayarak düzenleyin.
3. Bir dosyadaki teati adımlarını (Asıl, karşı, birleşen) modal içinde yönetin. Adım durumları ve tebliğ tarihleri süre sonu ve ön inceleme uyarılarını besler.
4. **İçe aktar** ekranından Excel/CSV şablonunu indirip doldurun; dosyayı seçip önizleyin ve içe aktarın.
5. **Dışa aktar / yedek** ekranından Excel, CSV veya JSON yedeği indirin.
6. **Ayarlar** ekranından kullanım modunu, kurum bilgilerinizi ve temayı değiştirin.

`Esc` tuşu açık olan modalı kapatır.

## İçe Aktarma Biçimi

İçe aktarma ekranındaki **Şablon indir** düğmeleriyle CSV veya Excel şablonu indirebilirsiniz. Zorunlu alanlar: yıl, esas numarası ve temel dosya bilgileri. Karşı ve birleşen dosyalar için ek satırlar aynı dosya altında birleştirilir. Başlık eşleme büyük/küçük harf ve Türkçe karakter farklarını tolere eder.

## Testler

```powershell
npm test
```

`tests/run.js` bağımlılıksız olarak şunları doğrular: örnek veri dağılımı, şablon CSV ayrıştırma, atla/güncelle mantığı, depolama ve yedekleme, CSV dışa→içe aktarma turu, XLSX yazma/okuma, arayüz yardımcıları, uygulama modülünün yüklenmesi, dosya referansları ve yerel sunucu davranışları.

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
│  ├─ core.js          Yardımcılar, süre/uyarı hesapları, şema
│  ├─ mock.js          Örnek veri üretimi
│  ├─ store.js         localStorage, ayarlar ve yedek yönetimi
│  ├─ import.js        Excel/CSV içe ve dışa aktarma, başlık eşleme
│  ├─ ui.js            Tablo, takvim ve açıklama bileşenleri
│  └─ app.js           Uygulama denetleyicisi, modallar, olaylar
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
