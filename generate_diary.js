import fs from 'fs';

const holidays2026 = [
  '2026-03-20', // Ramazan Bayramı 1. Gün
  '2026-04-23', // Ulusal Egemenlik ve Çocuk Bayramı
  '2026-05-01', // Emek ve Dayanışma Günü
  '2026-05-19', // Atatürk'ü Anma, Gençlik ve Spor Bayramı
  '2026-05-28', // Kurban Bayramı Arife
  '2026-05-29', // Kurban Bayramı 1. Gün
];

function isHoliday(dateStr) {
  return holidays2026.includes(dateStr);
}

function formatDate(date) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}.${m}.${y}`;
}

const topicsRaw = [
  { aim: "STAJ KABULÜ VE ÇALIŞMA ORTAMI TANITIMI", subjects: ["Staj işlemlerinin tamamlanması.", "Geliştirme makinesi kurulumu ve güvenlik hakları.", "Proje hedefleri hakkında toplantı."] },
  { aim: "PROJE GEREKSİNİMLERİNİN BELİRLENMESİ", subjects: ["Uygulama temel işlevlerinin dokümantasyonu.", "Hedef kullanıcı kitlesinin belirlenmesi."] },
  { aim: "SİSTEM MİMARİSİ TASARIMI", subjects: ["React, Node.js ve SQLite tabanlı 3 katmanlı mimarinin çizimi.", "İstemci-sunucu haberleşme modelinin kararlaştırılması."] },
  { aim: "GELİŞTİRME ORTAMININ AYARLANMASI", subjects: ["Node.js ve gerekli NPM paketlerinin kurulumu.", "VS Code eklentilerinin (ESLint, Prettier) entegrasyonu."] },
  { aim: "VİTE VE REACT PROJE İSKELETİ", subjects: ["Vite ile React/TypeScript şablonunun oluşturulması.", "Git/GitHub entegrasyonu ve ilk veri aktarımı."] },
  
  { aim: "TAILWINDCSS KURULUMU GÖRSEL TASARIM", subjects: ["Modüler CSS çerçevesinin projeye dahil edilmesi.", "Tema renklerinin Tailwind config içerisine eklenmesi."] },
  { aim: "KARANLIK TEMA (DARK MODE) ALTYAPISI", subjects: ["Uygulama genelinde 'Dark Mode' öncelikli tema mantığının (CSS variables) uygulanması."] },
  { aim: "NAVİGASYON VE DURUM YÖNETİMİ", subjects: ["Sayfalar arası geçişin state tabanlı yönlendirme ile inşası.", "React hooks (useState) kullanılarak durum yönetiminin tasarlanması."] },
  { aim: "GEÇİŞ ANİMASYONLARI", subjects: ["Framer Motion kütüphanesinin yüklenmesi.", "Sayfalar (views) arası animasyon mantığının test edilmesi."] },
  { aim: "CHECK-IN EKRANI TEMEL TASARIMI", subjects: ["Günlük kontrol (check-in) modal yapısının oluşturulması.", "Tasarımda kullanılacak ikonların seçimi."] },
  
  { aim: "DUYGU DURUM İKONLARININ ENTEGRASYONU", subjects: ["Ruh halleri (mutlu, odaklı, huzurlu vb) için 7 farklı ikon bileşeni tasarımı.", "Grid (ızgara) yapısında ikonların konumlandırılması."] },
  { aim: "KULLANICI METİN GİRİŞİ (TEXTAREA)", subjects: ["Günlük kaydı yazısı için input alanının tasarlanması.", "Yazılan metnin durum değişkenine (state) bağlanması."] },
  { aim: "SUNUCU (BACKEND) KODLAMASINA GİRİŞ", subjects: ["Express.js tabanlı 'server/index.js' iskeleti yazımı.", "Port ve Middleware ayarlarının yapılması."] },
  { aim: "REST API VE JSON FORMATLAMASI", subjects: ["İstemci ve sunucu haberleşmesindeki veri standartlarının kabulü.", "API test endpointinin (GET /health) oluşturulması."] },
  { aim: "VERİTABANI KURULUMU VE BAĞLANTISI", subjects: ["Better-sqlite3 entegrasyonu ve 'db.js' dosyasının yaratılması.", "Günlük log kayıt tablolarının şemasının oluşturulması."] },

  { aim: "VERİ EKLEME (POST) ENDPOINT YAZIMI", subjects: ["Duygu durumu verilerinin SQLite tablosuna yazılması.", "Veritabanı enjeksiyon testleri ve 'Parameterized Query' kullanımı."] },
  { aim: "VERİ GETİRME (GET) ENDPOINT YAZIMI", subjects: ["Tüm güncel kayıtların istemciye (frontend) döndürülmesi.", "Yüklenme hızı analizi ve veri yapılandırması."] },
  { aim: "API SERVİS DOSYASI (FRONTEND)", subjects: ["Tüm fetch operasyonlarını barındıran 'api.ts' sınıfının yazılması.", "Uygulama üzerindeki HTTP hata operasyonlarının ele alınması."] },
  { aim: "GOOGLE GEMINI YAPAY ZEKA GİRİŞİ", subjects: ["Yapay zeka asistanın projeye dahil edilmesi için API oluşturulması.", "Gemini Modellerinin (.env) ortam değişkenlerine kaydedilmesi."] },
  { aim: "GEMINI PROMPT MÜHENDİSLİĞİ", subjects: ["Backend içinde gemini.js servisi yazılarak analiz promptlarının optimizasyonu."] },

  { aim: "YAPAY ZEKA YANSIMA EKRANI (FRONTEND)", subjects: ["AI tarafından dönen JSON analiz formatındaki veriyi ön yüze (UI) aktarma mekanizmasının tasarlanması."] },
  { aim: "ÇOKLU DİL DESTEĞİ MİMARİSİ (I18N)", subjects: ["Uygulama dilinin LocalStorage'da tutulması, i18n dosyasındaki çeviri değişkenleriyle bağlanması."] },
  { aim: "TÜRKÇE İNGİLİZCE ÇEVİRİ ENTEGRASYONU", subjects: ["Varsayılan arayüzdeki yazılı tüm string ifadelerin tercüme değişkenlerine döndürülmesi."] },
  { aim: "THREE.JS VE 3D UZAY KURULUMU", subjects: ["React Three Fiber ortamının kurulması.", "Canvas bileşeni üzerinde temel yörünge nesnelerinin oluşturulması."] },
  { aim: "RUH EVRENİ (SOUL UNIVERSE) KAMERA AYARLARI", subjects: ["3D ortam için PerspectiveCamera konumlandırması.", "Işık, yansıma ve karanlık uzay arkaplan ortam ayarları."] },

  { aim: "GEZEGEN (GLTF) VE KRİSTAL MODELLERİ", subjects: ["Geçmiş günleri temsil eden 3D obje tasarımlarının yüklenmesi ve materyal (material) niteliklerinin ayarlanması."] },
  { aim: "3D YÖRÜNGE VE ETKİLEŞİM", subjects: ["Fare veya dokunmatik kaydırma ile 'Carousel' tarzında dönen zaman tüneli efektinin programlanması."] },
  { aim: "3D SAHNE İLE VERİ UYUMLULUĞU", subjects: ["Her bir gün için atanan rengin, o güne ait duygu durumu parametresi doğrultusunda değiştirilmesi."] },
  { aim: "PWA (PROGRESSIVE WEB APP) MANİFEST", subjects: ["Yüklenebilir uygulama altyapısı için public/manifest.json dosyasının yazılması.", "Uygulama özelliklerinin detaylandırılması."] },
  { aim: "SERVİS ÇALIŞANI (SERVICE WORKER)", subjects: ["Arka planda çalışacak sw.js dosyasının tanımlanması.", "Statik dosyaların önbellek (Cache Storage) için yapılandırılması."] },

  { aim: "ÇEVRİMDIŞI ÇALIŞMA (OFFLINE KONTROLÜ)", subjects: ["İnternet modülünün kapatılarak 'Cache First' mimarisinin uygulamanın sürekliliğindeki testleri."] },
  { aim: "WEB PUSH BİLDİRİM SUNUCUSU", subjects: ["VAPID anahtari üzerinden Push Protocol mimarisinin arka yuzde programlanması."] },
  { aim: "KULLANICI İZİN (PERMISSION) SİSTEMİ", subjects: ["İstemciden bildirim izni talebi ekranının sunulması ve sunucu paneline abone nesnesinin iletilmesi."] },
  { aim: "ZAMANLANMIŞ GÖREV (CRON JOB) HATIRLATICILAR", subjects: ["Kullanıcıların seçtiği akşam saatlerine göre hatırlatma döngüsünün 'node-cron' modülüyle tetiklenmesi."] },
  { aim: "BİLDİRİM TESTLERİ", subjects: ["Servis çalışanının gelen Push mesajını cihazın kilit ekranına düşürecek event listener kodlamaları."] },

  { aim: "TAKVİM (CALENDAR) VE HAFTALIK ÖZET", subjects: ["Kullanıcının son 7 gündeki gelişimini listelemek amacıyla veritabanı sorgularının yazılması."] },
  { aim: "AI İLE HAFTALIK DEĞERLENDİRME", subjects: ["Bir haftalık metin verisinin yapay zekaya aktarılarak gelişim skoru (growth score) çekilmesi."] },
  { aim: "HAFTALIK ÖZET GRAFİKLERİ VE BİLEŞENİ", subjects: ["Denen verilerin grafik veya bar UI elementleriyle kullanıcının karşısına sunulması tasarım aşamaları."] },
  { aim: "KARADELİK (BLACK HOLE) MEKANİĞİ KONSEPT", subjects: ["Kullanıcının kötü ruh hallerini iptal etmek veya ritüel ile silmek için sistem mimarisinin revizesi."] },
  { aim: "SİLME YERİNE BAYRAK (FLAG) MANTIĞI", subjects: ["SQLite veritabanı yapısına ALTER TABLE metoduyla 'is_sacrificed' boolean alanının gömülmesi."] },

  { aim: "KARADELİK 3D GÖRSEL EFEKTLERİ", subjects: ["Olay ufku (Event Horizon) simülasyonunu sağlayacak üç boyutlu materyal algoritmaları."] },
  { aim: "PARÇACIK SİSTEMİ (PARTICLE ACCRETION)", subjects: ["Uzay tozu ve ışık hüzmelerinin (vortex particles) dönüş animasyonunun Framer Motion ve Three.js adaptasyonları."] },
  { aim: "RİTÜEL ARAYÜZÜ (MODAL)", subjects: ["Kullanıcının negatif günleri seçebileceği liste penceresinin (Selection UI) projelendirilmesi."] },
  { aim: "SİLİNEN VERİLERİN YÖNETİMİ (POST /RITUAL)", subjects: ["Arka yüzde dizi halindeki (Array) ID numaralarının veritabanından filtrelenmesi ve update işlemlerinin kodlanması."] },
  { aim: "BEKLEME (COOLDOWN) UYGULAMASI", subjects: ["İşlemin ardışık tekrarlanmasını engellemek üzere bir kronometre algoritmasının LocalStorage içerisine gömülmesi."] },

  { aim: "YANSIMA İHTİMALLERİ VE ŞANS DÖNGÜSÜ", subjects: ["Sistemin rastlantısal (math.random) kurguyla çeşitli kozmik cevaplar veya %15 ihtimalle 'hiçlik' vermesi hesaplamaları."] },
  { aim: "İSTATİSTİK SAYACI VE API ENDPOINTİ", subjects: ["Silinen toplam ruh taşlarının sayımını yapmak için GET /api/stats geliştirilme modülü ve arayüz bağı."] },
  { aim: "FRONTEND KANCA (HOOK) REFAKTÖRÜ", subjects: ["useBlackHole isimli state yöneticisinin kod yapısındaki async/await kapatma/referans (closure) hatalarının giderilmesi."] },
  { aim: "BİLDİRİM MESAJLARI (TOAST ALERTS)", subjects: ["Başarılı işlem (Success) veya Hata (Error) uyarılarının global UI katmanına yerleştirilmesi."] },
  { aim: "GLOBAL AURA (TOPLULUK RİTMİ) SERVİSİ", subjects: ["Simüle edilmiş canlı kullanıcı sayısı veya işlem sayısının arayüzde dinamik hareketliliğinin tasarlanması."] },

  { aim: "SAYFA VE MOBİL OPTİMİZASYONU", subjects: ["Responsive (CSS Media Queries) ayarlarla akıllı cihaz ekran limitasyonlarının giderilmesi."] },
  { aim: "TARAYICI (SAFARI/CHROME) UYUMLULUKLARI", subjects: ["CSS Blur filtrelerinin (backdrop-filter) vendor önekleri eklenerek safari üzerinde çalıştırılması testleri."] },
  { aim: "UYGULAMA KAPANIŞ DURUMLARI (STATE PERSISTENCE)", subjects: ["Yenileme yapıldığında React tarafında verinin kaybolmasını engellemek için State->LocalStorage hibrit modeli."] },
  { aim: "TYPESCRIPT TİP GÜVENLİĞİ", subjects: ["Tüm modellerin, propların ve API dönüş metinlerinin (interfaces) TS standartlarına getirilmesi operasyonu."] },
  { aim: "ESLINT VE PRETTIER KONTROLLERİ", subjects: ["Kod okunabilirliği ve standart kod temizliği testinden geçen proje parçalarının taranması ve düzeltilmesi."] },

  { aim: "MAĞAZA (SHOP) SAYFASI YER TUTUCUSU", subjects: ["Gelecek güncellemeler için placeholder arayüz kodlanması ve 'App.tsx' durum makinesine entegrasyonu."] },
  { aim: "GÖRSEL İKON (ASSETS) KÜÇÜLTME İŞLEMLERİ", subjects: ["Büyük boyutlu png dosyalarının Vite ile production aşamasında kullanılmak üzere boyut bazlı optimizasyonları."] },
  { aim: "KOD BÖLME (CODE SPLITTING) TASLAĞI", subjects: ["Rollup bundler kullanılarak yüksek JS boyutlarının (chunk) parçalara ayrılarak minify edilmesi işlemleri."] },
  { aim: "VERCEL BİLDİRİM (DEPLOYMENT) YAPILANDIRMASI", subjects: ["Ön yüzün (React) vercel sisteminde yayımlanması için build komut testi."] },
  { aim: "RENDER (BACKEND) YAYIMLAMA YAPILANDIRMASI", subjects: ["Express API altyapısının port ayarları ve ortam değişkenlerinin (Environment variables) cloud sisteme girişi."] },

  { aim: "VERİTABANI (SQLITE) SUNUCU EKRANI", subjects: ["Geçici Render diskine yazılan '.db' sisteminin Persistent Disk ayarlarına entegrasyon kararları."] },
  { aim: "TAM SİSTEM TESTİ VE BUG BULMA", subjects: ["Kullanıcı kayıt -> 3D Evren -> Ritüel eksenindeki uçtan uca veri bütünlüğünün test dokümantasyonu."] },
  { aim: "KARIŞIK LOG MESAJLARININ TEMİZLİĞİ", subjects: ["İstemci ve sunucu konsol çıktıları üzerindeki hassas bilgilerin (API KEY, Request Body) arındırılması."] },
  { aim: "GÜVENLİK (CORS VE RATE LIMITING)", subjects: ["İstemciyi aşırı yükleme saldırılarından korumak amaçlı Express limitleyici ve CORS kurallarının ayarlanması."] },
  { aim: "PROJENİN VERSİYONLANMASI", subjects: ["Git branch modellemesi kullanılarak versiyon etiketlerinin atılması. (v1.0.0 Alpha)"] },
  
  { aim: "README.MD DÖKÜMANTASYONUNUN YAZILMASI", subjects: ["Kurulum, api adresleri ve geliştirme kurallarının geliştiricilere açıklanması amaçlı proje belgelerinin hazırlanması."] },
  { aim: "GITHUB SOHBET ARŞİVİ (WIKI)", subjects: ["Uygulanan mimari değişikliklerin repository içerisindeki doküman sayfasına listelenmesi."] },
  { aim: "AYARLAR (SETTINGS) EKRANI KÜK BİLEŞENİ", subjects: ["Dil seçimi ve hatırlatıcı izinlerini kullanıcının modifiye edebileceği arayüzün temel programı."] },
  { aim: "UYGULAMANIN KARALILIK TESTLERİ", subjects: ["Yüksek kayıt trafiği sırasında UI yavaşlamalarının giderilmesi (Memoization)"] },
  { aim: "SON DEĞERLENDİRME VE PROJE SUNUMU AŞAMASI", subjects: ["Staj boyunca geliştirilen web uygulamasının işlevlerinin, süreçteki hataların çözümleme taktiklerinin listelenmesi ve sunuma hazır edilmesi."] }
];

// If there are exactly 70 subjects, let's duplicate some refinement steps to get 75.
// We need exactly 75
while (topicsRaw.length < 75) {
  topicsRaw.push({
    aim: "OPTİMİZASYON VE KULLANICI DENEYİMİ İYİLEŞTİRMELERİ (" + (topicsRaw.length + 1 - 70) + ")",
    subjects: [
      "Kullanıcı testleri sonucu belirlenen küçük arayüz yavaşlamalarının düzeltilmesi.",
      "Frontend üzerindeki bileşen yükleme sürelerinin (Lighthouse skorları) ölçümlenmesi."
    ]
  });
}

function generate() {
  let dates = [];
  let currentDate = new Date('2026-02-09');

  while (dates.length < 75) {
    let dayOfWeek = currentDate.getDay();
    let dateStr = currentDate.toISOString().split('T')[0];
    
    // 0 = Pazar, 6 = Cumartesi
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !isHoliday(dateStr)) {
      dates.push(new Date(currentDate));
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }

  let content = '# STAJ DEFTERİ GÜNLÜK RAPORLARI\n\n*(TS Teknik Resim Norm Yazı Kurallarına uygun, objektif, 3. tekil şahıs diliyle)*\n\n---\n\n';

  for (let i = 0; i < 75; i++) {
    let dateStr = formatDate(dates[i]);
    let dayNumber = i + 1;
    let t = topicsRaw[i];
    
    content += `**Gün No:** ${dayNumber}\n`;
    content += `**Tarih:** ${dateStr}\n`;
    content += `**Amaç:** ${t.aim}\n\n`;
    content += `**Konular/Yapılan İşler:**\n`;
    t.subjects.forEach(subject => {
      content += `- ${subject}\n`;
    });
    content += `\n---\n\n`;
  }
  
  return content;
}

const finalMarkdown = generate();
fs.writeFileSync('C:/Users/gamer/.gemini/antigravity/brain/ebb19661-ae46-4b29-8eea-4151c0a2e3c0/staj_defteri_raporu.md', finalMarkdown);
console.log('Artifact created successfully.');
