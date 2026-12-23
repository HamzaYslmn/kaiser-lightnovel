import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Map as MapIcon } from 'lucide-react';
import mapImage from '@/assets/map.avif';
import OptimizedImage from '@/components/OptimizedImage';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useProgressStore } from '@/store/progress';
import { books, splitTitle } from '@/utils/markdown';

// MARK: - Home: the world, then the shelf with every book set in it (each folder in content/stories/)
export default function Library() {
  useDocumentMeta('Kaiser Dünyası | Türkçe Fantastik Roman');
  useEffect(() => { window.scrollTo(0, 0); }, []); // braces: scrollTo gives a promise back in new browsers

  const { last, map } = useProgressStore();
  const reading = books.find((b) => b.slug === last) ?? books.find((b) => map[b.slug]);
  const next = reading?.pages.find((p) => p.slug === map[reading.slug]);

  return (
    <div className="flex min-h-svh flex-col">
      <header className="relative isolate overflow-hidden">
        <img
          src={mapImage} alt="" width={1600} height={950} fetchPriority="high"
          className="absolute inset-0 -z-10 h-[calc(100%-2px)] w-full object-cover"
        />
        <div className="absolute inset-x-0 -bottom-px top-0 -z-10 bg-linear-to-t from-(--bg) via-(--bg)/80 to-(--bg)/10" />
        <div className="mx-auto flex min-h-[min(52svh,30rem)] max-w-5xl flex-col justify-end px-5 pb-6 pt-32 sm:px-8">
          <h1 className="title text-5xl sm:text-7xl">Kaiser Dünyası</h1>
          <p className="mt-4 max-w-xl leading-relaxed">Manayla işleyen bir dünyada geçen Türkçe fantastik romanlar.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {reading && next && (
              <Link to={`/reader/${reading.slug}/${next.slug}`} className="button bg-(--accent) text-(--bg)">
                <BookOpen size={18} />
                Devam et: {books.length > 1 && `${reading.title}, `}{splitTitle(next.title)[1]}
              </Link>
            )}
            <a href={`${import.meta.env.BASE_URL}map/`} className="button border border-(--line) bg-(--card)">
              <MapIcon size={18} />
              Dünya haritası
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16 pt-6 sm:px-8">
        <h2 className="title mb-5 text-2xl">Kitaplar</h2>
        <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-4">
          {books.map((b) => {
            const at = b.pages.findIndex((p) => p.slug === map[b.slug]) + 1;
            return (
              <li key={b.slug}>
                <Link to={`/reader/${b.slug}`} className="group block">
                  <div className="aspect-[2/3] overflow-hidden rounded-lg border border-(--line) bg-(--card) shadow-lg transition-transform duration-200 group-hover:-translate-y-1.5">
                    {b.pages[0].cover && <OptimizedImage src={b.pages[0].cover} alt="" width={1024} height={1024} className="h-full w-full object-cover" />}
                  </div>
                  <h3 className="title mt-3 text-xl group-hover:text-(--accent)">{b.title}</h3>
                  <p className="mt-1 text-xs text-(--muted)">{at ? `Bölüm ${at} / ${b.pages.length}` : `${b.pages.length} bölüm`}</p>
                  {at > 0 && <div className="mt-2 h-1 rounded-full bg-(--fill)"><div className="h-full rounded-full bg-(--accent)" style={{ width: `${(at / b.pages.length) * 100}%` }} /></div>}
                </Link>
              </li>
            );
          })}
        </ul>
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
