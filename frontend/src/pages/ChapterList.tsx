import { Link } from 'react-router-dom';
import { useProgressStore } from '@/store/progress';
import { splitTitle, type Book } from '@/utils/markdown';

// MARK: - A book's chapters: on the home page and in the reader's contents
export default function ChapterList({ book, onPick }: { book: Book; onPick?: () => void }) {
  const here = useProgressStore((s) => s.map[book.slug]);
  const at = useProgressStore((s) => s.at[book.slug] ?? 0);
  const current = book.pages.findIndex((p) => p.slug === here);
  return (
    <ol className="divide-y divide-(--line)">
      {book.pages.map((p, i) => {
        const [no, name] = splitTitle(p.title);
        return (
          <li key={p.slug}>
            <Link
              to={`/reader/${book.slug}/${p.slug}`}
              onClick={onPick}
              aria-current={i === current ? 'page' : undefined}
              className="group flex items-baseline gap-4 rounded-lg px-3 py-3.5 transition-colors hover:bg-(--fill) aria-[current]:text-(--accent)"
            >
              <span className="w-16 shrink-0 text-xs text-(--muted)">{no}</span>
              <span className={`min-w-0 flex-1 ${i < current ? 'text-(--muted)' : 'font-medium'}`}>{name}</span>
              <span className="shrink-0 text-xs tabular-nums text-(--muted)">
                {i < current ? 'Okundu' : i === current ? `%${Math.round(at * 100)}` : `${p.minutes} dk`}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
