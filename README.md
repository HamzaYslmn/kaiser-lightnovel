# Kaiser Dünyası

Türkçe fantastik roman serisi. **[hamzayslmn](https://github.com/hamzayslmn)** tarafından yazılmıştır.

📖 **Oku:** https://hamzayslmn.github.io/kaiser-lightnovel/

🗺️ **Dünya haritası:** https://hamzayslmn.github.io/kaiser-lightnovel/map/

Manayla işleyen bir dünyada geçen Türkçe fantastik romanlar. İlk kitap **Kaiser**: 2053 Anakara'da
sigortası tedavisini karşılamadığı için ölen bir mühendis bu dünyada uyanır.

- **Tür:** Fantastik, isekai, bilim fantezisi
- **Dil:** Türkçe

## Teknik

- Okuma sitesi React ve Vite ile yapılır, GitHub Pages üzerinde yayımlanır.
- Her kitap `content/stories/<kitap>/` klasöründedir: adı ile tanıtımı `book.json`, bölümleri
  `chapters/`, görselleri `assets/` içinde durur. Yeni bir klasör açınca site kitabı kendiliğinden listeler.
- Her bölüm için ayrı bir HTML sayfası derlenir. Site haritası ile `robots.txt` da derlemede üretilir.
- Site telefona ve bilgisayara uygulama gibi kurulur. Bütün bölümler ilk açılıştan sonra internetsiz de okunur.
- Dünya haritası `content/stories/kaiser/docs/map/` klasöründedir.

## Lisans

Site tasarımını (`frontend/`) ticari olmayan amaçla kopyalayabilirsiniz. Hikâyenin,
yaratıkların, dünyanın, haritanın ve görsellerin bütün hakları saklıdır. Ticari kullanım
için önce yazardan izin alın. Ayrıntılar [LICENSE](LICENSE) dosyasındadır.
