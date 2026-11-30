# ÖNSEZİ: Acil Serviste Akıllı Triyaj

Acil servislerde yapay zekâ destekli akıllı triyaj ve dinamik hasta önceliklendirme sistemi için etkileşimli demo. GAZİ AI TECH 2026, AI-TECH-427-2.

**Canlı demo:** https://tugba250.github.io/onsezi/

## Özellikler

- Triyaj ekranı: yaşamsal bulgular ve Türkçe şikâyet metninden kritik durum riski, renk önerisi
- Açıklanabilirlik: her bulgunun riske katkısı, karşı-olgusal açıklama ve izlem eşikleri
- Güvenlik kuralı: model hastayı yalnızca yukarı taşır, son karar hemşirede
- Canlı bekleme listesi: yeni ölçümlerle yeniden sıralama ve kötüleşme uyarısı
- Etki simülasyonu: tek seferlik ve dinamik triyajın 30 tekrarlı karşılaştırması
- Senaryo modu: 1 dakikalık otomatik kullanım akışı

## Çalıştırma

Kurulum gerekmez. `index.html` dosyasını tarayıcıda açman yeterli. VS Code'da **Live Server** eklentisiyle de açabilirsin.

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `index.html` | Sayfa yapısı |
| `style.css` | Görünüm |
| `app.js` | Model, simülasyon ve arayüz mantığı |

## Not

Risk modeli NEWS2 bulgu aralıkları üzerine kurulmuş, açıklanabilir toplamsal bir demo modelidir; parametreler gösterim içindir. Şikâyet analizi demoda anahtar ifade eşlemesiyle yapılır, projede BERTurk ile yapılacaktır. Hasta örnekleri kurgusaldır.
