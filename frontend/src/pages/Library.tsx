import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Map as MapIcon } from 'lucide-react';
import mapImage from '@/assets/map.avif';
import ChapterList from '@/pages/ChapterList';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useProgressStore } from '@/store/progress';
import { books, splitTitle } from '@/utils/markdown';

const MAP_URL = `${import.meta.env.BASE_URL}map/`;
const MAIN = 'kaiser';

// MARK: - Home: Kaiser first, then the side stories (any other folder in content/stories/)
export default function Library() {
  useDocumentMeta('Kaiser | Türkçe Fantastik Roman');
  useEffect(() => { window.scrollTo(0, 0); }, []); // braces: scrollTo gives a promise back in new browsers

  const kaiser = books.find((b) => b.slug === MAIN)!;
  const sides = books.filter((b) => b.slug !== MAIN);
  const saved = useProgressStore((s) => s.map[MAIN]);
  const next = kaiser.pages.find((p) => p.slug === saved);

  return (
    <div className="min-h-svh">
      <header className="relative isolate overflow-hidden">
        <img
          src={mapImage} alt="" width={1600} height={950} fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-(--bg) via-(--bg)/80 to-(--bg)/10" />
        <div className="mx-auto flex min-h-[72svh] max-w-3xl flex-col justify-end px-5 pb-10 pt-40 sm:px-8">
          <h1 className="title text-6xl sm:text-8xl">Kaiser</h1>
          <p className="mt-4 max-w-xl leading-relaxed">
            2053 Anakara'da sigortası tedavisini karşılamadığı için ölen bir mühendis, manayla işleyen ve
            makinelerini kimsenin anlamadığı bir dünyada uyanır.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={`/reader/${MAIN}/${(next ?? kaiser.pages[0]).slug}`} className="button bg-(--accent) text-(--bg)">
              <BookOpen size={18} />
              {next ? `Devam et: ${splitTitle(next.title)[1]}` : 'Okumaya başla'}
            </Link>
            <a href={MAP_URL} className="button border border-(--line) bg-(--card)">
              <MapIcon size={18} />
              Dünya haritası
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-2 pb-16 pt-8 sm:px-5">
        <h2 className="title px-3 pb-3 text-2xl">Bölümler</h2>
        <ChapterList book={kaiser} />
        {sides.length > 0 && <h2 className="title px-3 pb-3 pt-12 text-2xl">Yan hikâyeler</h2>}
        {sides.map((b) => (
          <section key={b.slug} className="pb-6">
            <h3 className="px-3 pb-1 font-medium">{b.title}</h3>
            <ChapterList book={b} />
          </section>
        ))}
      </main>

      <footer className="flex justify-center gap-5 pb-10 text-xs text-(--muted)">
        <a href="https://github.com/hamzayslmn" className="hover:text-(--text)">© hamzayslmn</a>
        <a href="https://github.com/HamzaYslmn/kaiser-lightnovel/blob/main/LICENSE" className="hover:text-(--text)">
          Bütün hakları saklıdır
        </a>
      </footer>
    </div>
  );
}
