import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';
import ChapterList from '@/pages/ChapterList';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useProgressStore } from '@/store/progress';
import { books, splitTitle, type Book } from '@/utils/markdown';

export default function BookPage() {
  const { bookSlug } = useParams();
  const book = books.find((b) => b.slug === bookSlug);
  return book ? <Card book={book} /> : <Navigate to="/" replace />;
}

// MARK: - One book: its cover, what it is about, its chapters
function Card({ book }: { book: Book }) {
  useDocumentMeta(`${book.title} | Kaiser Dünyası`);
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const saved = useProgressStore((s) => s.map[book.slug]);
  const next = book.pages.find((p) => p.slug === saved);
  const first = book.pages[0];
  return (
    <main className="mx-auto max-w-3xl px-5 pb-16 pt-4 sm:px-8">
      <Link to="/" className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-(--muted) hover:text-(--text)">
        <ArrowLeft size={18} />
        Kütüphane
      </Link>
      <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:gap-9">
        {first.cover && (
          <div className="w-40 shrink-0 sm:w-56">
            <OptimizedImage src={first.cover} alt="" width={1024} height={1024} className="aspect-[2/3] w-full rounded-lg object-cover shadow-lg" />
          </div>
        )}
        <div className="sm:self-end">
          <h1 className="title text-5xl sm:text-6xl">{book.title}</h1>
          <p className="mt-4 leading-relaxed text-(--muted)">{book.about}</p>
          <Link to={`/reader/${book.slug}/${(next ?? first).slug}`} className="button mt-6 bg-(--accent) text-(--bg)">
            <BookOpen size={18} />
            {next ? `Devam et: ${splitTitle(next.title)[1]}` : 'Okumaya başla'}
          </Link>
        </div>
      </div>
      <h2 className="title mb-2 mt-12 text-2xl">Bölümler</h2>
      <div className="-mx-3"><ChapterList book={book} /></div>
    </main>
  );
}
