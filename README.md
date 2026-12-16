# ÖNSEZİ: Smart Triage for Emergency Departments (Acil Serviste Akıllı Triyaj)

## English summary

ÖNSEZİ is an interactive demo of an AI-supported smart triage and dynamic patient prioritisation system for emergency departments. It was a finalist at **Gazi AI Tech 2026** (Gazi University), among 100 finalists selected from 1,035 applications.

**Live demo:** https://tugba250.github.io/onsezi/

Key features:

- Triage screen: estimates critical-condition risk and suggests a triage colour from vital signs and the patient's complaint text (Turkish)
- Explainability: each finding's contribution to the risk, counterfactual explanations and monitoring thresholds
- Safety rule: the model can only move a patient up in priority; the final decision stays with the nurse
- Live waiting list: re-ranks patients with new measurements and warns about deterioration
- Impact simulation: compares one-time and dynamic triage over 30 repeated runs

The risk model is an explainable additive demo model built on NEWS2 ranges, with illustrative parameters. Complaint analysis uses keyword matching in the demo; the full project plans BERTurk. All patient cases are fictional.

---

## Türkçe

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
