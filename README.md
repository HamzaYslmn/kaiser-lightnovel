# Kaiser

Türkçe fantastik roman. **[hamzayslmn](https://github.com/hamzayslmn)** tarafından yazılmıştır.

📖 **Oku:** https://hamzayslmn.github.io/kaiser-lightnovel/

🗺️ **Dünya haritası:** https://hamzayslmn.github.io/kaiser-lightnovel/map/

2053 Anakara'da sigortası tedavisini karşılamadığı için ölen bir mühendis, manayla işleyen ve
makinelerini kimsenin anlamadığı bir dünyada uyanır. Bu depoda ana hikâye ile yan hikâyeleri
bulunur, yeni bölümler düzenli olarak eklenir.

- **Tür:** Fantastik, isekai, bilim fantezisi
- **Dil:** Türkçe

## Teknik

- Okuma sitesi React ve Vite ile yapılır, GitHub Pages üzerinde yayımlanır.
- Ana hikâye `content/stories/kaiser/chapters/` klasöründedir. Yan hikâye için
  `content/stories/<hikâye>/chapters/` klasörü açmak yeter, site onu kendiliğinden listeler.
- Her bölüm için ayrı bir HTML sayfası derlenir. Site haritası ile `robots.txt` da derlemede üretilir.
- Dünya haritası `content/stories/kaiser/docs/map/` klasöründedir.

## Lisans

Site tasarımını (`frontend/`) ticari olmayan amaçla kopyalayabilirsiniz. Hikâyenin,
yaratıkların, dünyanın, haritanın ve görsellerin bütün hakları saklıdır. Ticari kullanım
için önce yazardan izin alın. Ayrıntılar [LICENSE](LICENSE) dosyasındadır.
