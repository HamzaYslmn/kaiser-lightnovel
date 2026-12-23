import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, List, Map as MapIcon, Settings2 } from 'lucide-react';
import ChapterList from '@/pages/ChapterList';
import ChapterContent from '@/pages/reader/ChapterContent';
import NewChapterButton from '@/pages/reader/NewChapterButton';
import Pagination from '@/pages/reader/Pagination';
import Settings from '@/pages/reader/Settings';
import Sheet from '@/pages/reader/Sheet';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useEditingStore } from '@/store/editing';
import { useProgressStore } from '@/store/progress';
import { books, loadText, type Book, type Text } from '@/utils/markdown';

export default function Reader() {
  const { bookSlug, pageSlug } = useParams();
  const book = books.find((b) => b.slug === bookSlug);
  const index = book?.pages.findIndex((p) => p.slug === pageSlug) ?? -1;
  if (!book || index < 0) return <Navigate to={book ? `/reader/${book.slug}` : '/'} replace />;
  return <Chapter key={`${bookSlug}/${pageSlug}`} book={book} index={index} />;
}

type Open = 'contents' | 'settings' | { note: string } | null;

function Chapter({ book, index }: { book: Book; index: number }) {
  const page = book.pages[index];
  const prev = book.pages[index - 1];
  const next = book.pages[index + 1];
  const navigate = useNavigate();
  const editing = useEditingStore((s) => s.editing);
  const [text, setText] = useState<Text | null>(null);
  const [bar, setBar] = useState(true);
  const [open, setOpen] = useState<Open>(null);
  const line = useRef<HTMLDivElement>(null);

  useDocumentMeta(`${page.title} | ${book.title}`);

  useEffect(() => {
    let alive = true;
    useProgressStore.getState().visit(book.slug, page.slug);
    loadText(book.slug, page.slug).then((t) => { if (alive) setText(t); });
    return () => { alive = false; };
  }, [book.slug, page.slug]);

  // MARK: - Go back to the saved place, then follow the scroll: the line on top, the bar, the place
  useLayoutEffect(() => {
    if (!text) return;
    const { at, scrolled } = useProgressStore.getState();
    const room = () => document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, (at[book.slug] ?? 0) * room());
    let last = window.scrollY;
    let timer = 0;
    const follow = () => {
      const y = window.scrollY;
      const done = Math.min(1, Math.max(0, y / Math.max(1, room())));
      if (line.current) line.current.style.transform = `scaleX(${done})`;
      if (Math.abs(y - last) > 8) { setBar(y < last || y < 80); last = y; }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => scrolled(book.slug, done), 250);
    };
    follow();
    window.addEventListener('scroll', follow, { passive: true });
    return () => { window.removeEventListener('scroll', follow); window.clearTimeout(timer); };
  }, [text, book.slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest('dialog, input, textarea, [contenteditable]')) return;
      const to = e.key === 'ArrowLeft' ? prev : e.key === 'ArrowRight' ? next : undefined;
      if (to) navigate(`/reader/${book.slug}/${to.slug}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [book.slug, prev, next, navigate]);

  // MARK: - A tap on ¹ opens its note, a tap on the text shows or hides the bar
  function onTap(e: React.MouseEvent) {
    const target = e.target as HTMLElement;
    const note = target.closest<HTMLElement>('[data-note]')?.dataset.note;
    if (note) setOpen({ note: document.querySelector(`.notes li:nth-child(${note})`)?.innerHTML ?? '' });
    else if (!editing && !target.closest('a, button, input, textarea') && window.getSelection()?.isCollapsed) setBar((v) => !v);
  }

  const close = () => setOpen(null);
  const icon = 'flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-(--fill)';

  return (
    <>
      <div ref={line} className="fixed inset-x-0 top-0 z-20 h-0.5 origin-left scale-x-0 bg-(--accent)" />
      <header
        className={`fixed inset-x-0 top-0 z-10 border-b border-(--line) bg-(--bg) transition-transform duration-200 focus-within:translate-y-0 ${bar && !editing ? '' : '-translate-y-full'}`}
      >
        <div className="mx-auto flex max-w-3xl items-center gap-1 px-2 py-1">
          <Link to={`/reader/${book.slug}`} aria-label="Kitabın sayfası" title="Kitabın sayfası" className={icon}><ArrowLeft size={20} /></Link>
          <p className="min-w-0 flex-1 truncate text-sm">{page.title}</p>
          <a href={`${import.meta.env.BASE_URL}map/`} aria-label="Dünya haritası" title="Dünya haritası" className={icon}><MapIcon size={20} /></a>
          <button type="button" onClick={() => setOpen('contents')} aria-label="Bölümler" title="Bölümler" className={icon}><List size={20} /></button>
          <button type="button" onClick={() => setOpen('settings')} aria-label="Görünüm" title="Görünüm" className={icon}><Settings2 size={20} /></button>
        </div>
      </header>

      <article className="reading mx-auto min-h-svh px-5 pb-20 pt-20" onClick={onTap}>
        {text && (
          <>
            <ChapterContent book={book} page={page} text={text} />
            <Pagination book={book} prev={prev} next={next} />
            {import.meta.env.DEV && !next && <NewChapterButton book={book} />}
          </>
        )}
      </article>

      {open === 'contents' && <Sheet title={book.title} onClose={close}><ChapterList book={book} onPick={close} /></Sheet>}
      {open === 'settings' && <Sheet title="Görünüm" onClose={close}><Settings /></Sheet>}
      {open && typeof open === 'object' && (
        <Sheet title="Not" onClose={close}><div className="prose" dangerouslySetInnerHTML={{ __html: open.note }} /></Sheet>
      )}
    </>
  );
}
