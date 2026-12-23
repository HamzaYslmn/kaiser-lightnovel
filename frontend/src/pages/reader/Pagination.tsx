import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Book, Chapter } from '@/utils/markdown';

export default function Pagination({ book, prev, next }: { book: Book; prev?: Chapter; next?: Chapter }) {
  const card = 'flex min-h-16 items-center gap-3 rounded-xl border border-(--line) px-4 py-3 transition-colors hover:bg-(--fill)';
  return (
    <nav aria-label="Bölümler arası" className="mt-14 grid gap-3 sm:grid-cols-2">
      <Link to={next ? `/reader/${book.slug}/${next.slug}` : '/'} className={`${card} justify-end text-right sm:order-2`}>
        <span className="min-w-0">
          <span className="block text-xs text-(--muted)">{next ? 'Sonraki bölüm' : 'Son bölümü okudun'}</span>
          <span className="font-medium">{next ? next.title : 'Ana sayfa'}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-(--accent)" />
      </Link>
      {prev && (
        <Link to={`/reader/${book.slug}/${prev.slug}`} className={card}>
          <ChevronLeft size={18} className="shrink-0 text-(--muted)" />
          <span className="min-w-0">
            <span className="block text-xs text-(--muted)">Önceki bölüm</span>
            <span>{prev.title}</span>
          </span>
        </Link>
      )}
    </nav>
  );
}
