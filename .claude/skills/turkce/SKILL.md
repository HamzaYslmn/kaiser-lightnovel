---
name: turkce
description: Türkçe metin yazarken, düzeltirken veya gözden geçirirken imla, noktalama, anlatım bozukluğu ve ev üslubu denetimi yapar; şüpheli kelimeleri TDK Sözlük'ten doğrular. Bu depoda üretilen HER Türkçe metinde çalıştır - bölüm yazmak, sahne düzeltmek, paragraf yeniden kurmak, doküman çevirmek, hatta uzun sohbet yanıtı yazmak dâhil. Tetikleyiciler - 'imla kontrolü', 'yazım kontrolü', 'anlatım bozukluğu', 'Türkçe düzelt', 'metni düzelt', 'redaksiyon', 'gözden geçir', 'bu cümle doğru mu', 'TDK'de var mı', 'doğru yazımı ne', 'şu deyim doğru mu', ayrıca 'bölüm yaz', 'sahneyi düzelt', 'kısalt', 'birleştir', 'akıcı yap' gibi Türkçe metin üreten her istek. Kullanıcı 'imla' demese bile Türkçe cümle yazılıyorsa tetikle.
---

# Türkçe denetimi

`CLAUDE.md` sesi ve üslubu, bu skill yazımı ve cümle sağlamlığını taşır. Kuralı ikinci yere yazma.

## Sıra

1. `references/ozet.md` ile `references/proje-notlari.md` dosyalarını oku.
2. Metni cümle cümle özetin maddelerinden geçir.
3. Aynı metni `CLAUDE.md` içindeki "Sentences" ve "Narration" maddelerinden geçir.
4. Hatayı dosyada doğrudan düzelt. Rapor yalnızca istenirse verilir.
5. Düzelttiğin cümleyi bir kez daha oku.
6. Yeni bir hata türü çıktıysa `proje-notlari.md` dosyasına tek satır ekle. Kullanıcı yeni bir üslup kuralı
   koyduysa onu `CLAUDE.md` dosyasına yaz.

Kullanıcı istemedikçe subagent açma.

## Özet yetmezse

| Şüphe | Yer |
|---|---|
| Yazım, noktalama | `references/imla-kurallari.md` |
| Öge, vurgu, fiilimsi, bağlaç, tamlama | `references/cumle-yapisi.md` |
| Anlatım bozukluğu | `references/anlatim-bozukluklari.md` |
| Kelimenin yazımı | `https://yazim.tdk.gov.tr/#page=content%2F15-dizin.html` |
| Kelimenin anlamı, deyimin gerçek biçimi | `https://sozluk.gov.tr/kelime/KELIME` (*taş%20kesilmek*) |
| Köken, eski metin, halk ağzı, terim | `https://ozel.sozluk.gov.tr/kelime/KELIME` |

TDK'ye yalnızca tek bir kelime ya da deyim için bak. Sayfayı tarayıcı panelinde aç, beş saniye bekle,
`get_page_text` ile oku; `curl` ve WebFetch boş sayfa görür. "Sonuç Bulunamadı" çıkarsa `read_page` ile
"Bunu mu demek istediniz?" listesine bak.
