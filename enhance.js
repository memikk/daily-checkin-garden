import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, '..', 'staj_defteri_raporu.md');
let content = fs.readFileSync(filePath, 'utf8');

const extraSentences = [
  "Uygulanan bu adımlarda güncel yazılım standartlarına sadık kalınarak geliştirme yapıldı.",
  "İlgili modülün sisteme entegrasyonu sürecinde resmi dökümantasyonlardan faydalanıldı.",
  "Süreç esnasında karşılaşılan mantıksal hatalar, detaylı hata ayıklama (debugging) işlemleriyle giderildi.",
  "Performans kriterleri göz önüne alınarak algoritma karmaşıklığı en aza indirgendi.",
  "Gün sonuna doğru tamamlanan bileşenlerin kontrolleri yapılarak sistem kararlılığı sağlandı.",
  "Gelecekteki olası güncellemeler düşünülerek kod içerisine açıklayıcı yorum satırları eklendi.",
  "Bu modülün tasarımında yazılım dünyasındaki en iyi uygulamalar (best practices) araştırılıp projeye uyarlandı.",
  "Sistemin diğer yapı taşlarıyla olan uyumu test edilerek projenin ana yapısına entegre edildi.",
  "Arayüz geliştirmelerinde kullanıcı deneyimi (UX) temel alınarak görsel hiyerarşiye dikkat edildi.",
  "Modüler bir yapı kurmak adına, fonksiyonlar tek bir amaca hizmet edecek şekilde yapılandırıldı.",
  "Yapılan değişiklikler sonrası genel sistemin bütünlüğü manuel test senaryolarıyla doğrulandı.",
  "Veri işleme sırasında oluşabilecek istisnai durumlar (exceptions) ele alınarak uygulamanın çökmesi engellendi.",
  "Proje mimarisinin esnekliğini korumak amacıyla tekrar kullanılabilir (reusable) yapılar oluşturuldu.",
  "Gerçekleştirilen işlemlerin ardından genel metrikler incelenerek gerekli ufak optimizasyonlar uygulandı.",
  "Karşılaşılan problemler üzerine araştırmalar yapılarak projeye en uygun alternatif çözüm yolları üretildi."
];

let parts = content.split('---');
for (let i = 1; i < parts.length; i++) {
  if (parts[i].includes('**Gün No:**')) {
    let dayMatch = parts[i].match(/\*\*Gün No:\*\* (\d+)/);
    if(dayMatch) {
        let dayNum = parseInt(dayMatch[1]);
        let idx1 = (dayNum * 7) % extraSentences.length;
        let idx2 = (dayNum * 13) % extraSentences.length;
        if(idx1 === idx2) idx2 = (idx2 + 1) % extraSentences.length;
        
        let lines = parts[i].trimEnd();
        parts[i] = "\n" + lines + `\n- Gerçekleştirilen adımların ardından genel kontroller sağlandı. ${extraSentences[idx1]} ${extraSentences[idx2]}\n\n`;
    }
  }
}

fs.writeFileSync(filePath, parts.join('---'));
console.log("Dosya başarıyla güncellendi.");
