---
name: doc-sync
description: Kaiser bölümleriyle docs/ wiki'sini senkron tutar. Bir bölüm yazılırken, düzeltilirken ya da bittiğinde çalıştır; ayrıca kullanıcı 'dokümanları güncelle', 'docs'u eşitle', 'çakışma var mı', 'cross check' dediğinde. Yazarken bir sahne bir dokümanla çelişirse kullanıcıyı uyarır; bölüm bitince arc-map, characters, index ve yeni adları günceller.
---

# Doc sync

Yazılmış bölüm dokümanı yener: dokümanı bölüme uydur. Kullanıcının son sözü bölümle çelişirse ikisini gösterip sor
(sıra `canon` skill'inde).

## Yazarken

Yazmakta olduğun sahne bir dokümanla çelişiyorsa dur ve kullanıcıya söyle:
hangi dosya, hangi satır, sahne ne diyor. Hangi tarafın değişeceğine kullanıcı karar verir.
Göreceli ifadeler (hızlı/yavaş, sürü hayvanının tek görülmesi) çelişki değildir.

Yer, yol, yaratık, hava ya da yerleşim uydurmadan önce Kaiser'in haritadaki yerine bak:
`node content/stories/kaiser/docs/build.mjs` son bölümün konumunu, kubbesini, en yakın yerleşimleri
ve çevresindekileri yazar. Yakında olmayan bir şeyi sahneye koyma. Mesafe ve yön bölümle uyuşmazsa
bunu da çelişki say ve kullanıcıya söyle.

## Bölüm bitince

Bölümü baştan sona oku, sonra şunları güncelle:

1. `docs/story/arc-map.md`: bölümün bir iki cümlelik özeti, çıkış durumu (eşya, yara, bildikleri,
   bilmedikleri), açık iplikler.
2. `docs/story/characters.md`: yeni ya da değişen karakter.
3. `docs/index.md`: bölüm listesi ve başlıkları.
4. Yeni ad ya da terim çıktıysa: yaratık `docs/bestiary/`, terim `docs/world/glossary.md`.
5. Bölüm yeni bir dünya kuralı koyduysa o kuralın **sahibi olan tek dosyayı** güncelle.
6. Bölümün başlık bilgisindeki `location` satırı: Kaiser bölüm bitince nerede? Haritada adı olan bir yer
   (`location: "Hunters' camp"`) ya da `location: "x, y | İngilizce kısa tarif"`. Sonra `build.mjs`
   çalıştır; harita Kaiser Location katmanını (K) buradan alır.

Sonra linkleri denetle ve kullanıcıya hangi dosyaları değiştirdiğini kısaca söyle.

## Dokümanı yazarken

- Kısa ve esnek yaz. Belli olmayan sayıyı aralık olarak ver, `Open:` satırını yalnızca
  hikâyenin cevaplaması gereken bir konu için aç. Cevabı kimsenin aramadığı konuyu hiç anma.
- Kullanıcının sormadığı sebebi ve geçmişi ekleme, herkesin tahmin edeceği şeyi yazma (*savaş fiyatları yükseltir*).
  *Adı eski bir halk vermiş* yeter; o halkın sonunu uydurma, sorusunu da açma.
- Bir bilgi tek dosyada yaşar. Aynı bilgiyi ikinci bir yere yazmak yerine link ver.
- Yeni bir şeyin hangi dosyaya yazılacağını `docs/index.md` dosyasındaki "Adding something" tablosu
  gösterir. Yeni yaratığı `docs/bestiary/index.md` tablosuna `node build.mjs` ekler.
- Haritadaki açıklamalar MD'den üretilir: `> **Ad:**` satırları, `docs/places/` ve `docs/world/grounds.md`. Bunlar ya
  da `docs/map/data/` değişince `node content/stories/kaiser/docs/build.mjs` çalıştır; hata verirse
  sebebini düzelt. `docs/map/made.js` elle düzenlenmez.

