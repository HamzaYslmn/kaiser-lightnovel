import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Map as MapIcon } from 'lucide-react';
import mapImage from '@/assets/map.avif';
import OptimizedImage from '@/components/OptimizedImage';
import ChapterList from '@/pages/ChapterList';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useProgressStore } from '@/store/progress';
import { books, splitTitle, type Book } from '@/utils/markdown';

// MARK: - Home: the world, then every book set in it (each folder in content/stories/)
export default function Library() {
  useDocumentMeta('Kaiser Dünyası | Türkçe Fantastik Roman');
  useEffect(() => { window.scrollTo(0, 0); }, []); // braces: scrollTo gives a promise back in new browsers

  const { last, map } = useProgressStore();
  const reading = books.find((b) => b.slug === last) ?? books.find((b) => map[b.slug]);
  const next = reading?.pages.find((p) => p.slug === map[reading.slug]);

  return (
    <div className="min-h-svh">
      <header className="relative isolate overflow-hidden">
        <img
          src={mapImage} alt="" width={1600} height={950} fetchPriority="high"
          className="absolute inset-0 -z-10 h-[calc(100%-2px)] w-full object-cover"
        />
        <div className="absolute inset-x-0 -bottom-px top-0 -z-10 bg-linear-to-t from-(--bg) via-(--bg)/80 to-(--bg)/10" />
        <div className="mx-auto flex min-h-[min(64svh,36rem)] max-w-3xl flex-col justify-end px-5 pb-8 pt-40 sm:px-8">
          <h1 className="title text-5xl sm:text-7xl">Kaiser Dünyası</h1>
          <p className="mt-4 max-w-xl leading-relaxed">Manayla işleyen bir dünyada geçen Türkçe fantastik romanlar.</p>
          <div className="mt-7 flex flex-wrap gap-3">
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

      <main className="mx-auto grid max-w-3xl gap-14 px-5 pb-16 pt-8 sm:px-8">
        {books.map((b) => <BookCard key={b.slug} book={b} open={b === (reading ?? books[0])} started={!!map[b.slug]} />)}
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

function BookCard({ book, open, started }: { book: Book; open: boolean; started: boolean }) {
  const first = book.pages[0];
  return (
    <section>
      <div className="flex gap-5 sm:gap-7">
        {first.cover && (
          <div className="w-28 shrink-0 sm:w-44">
            <OptimizedImage src={first.cover} alt="" width={1024} height={1024} loading="lazy" className="aspect-[3/4] rounded-lg object-cover" />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="title text-3xl sm:text-4xl">{book.title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-(--muted) sm:text-base">{book.about}</p>
          {!started && (
            <Link to={`/reader/${book.slug}/${first.slug}`} className="button mt-5 bg-(--accent) text-(--bg)">
              <BookOpen size={18} />
              Okumaya başla
            </Link>
          )}
        </div>
      </div>
      <details open={open} className="mt-5">
        <summary className="cursor-pointer rounded-lg py-2 text-sm text-(--muted) hover:text-(--text)">{book.pages.length} bölüm</summary>
        <ChapterList book={book} />
      </details>
    </section>
  );
}
