import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ChapterEditor from '@/pages/reader/ChapterEditor';
import ChapterReadView from '@/pages/reader/ChapterReadView';
import { useEditingStore } from '@/store/editing';
import type { Book, Chapter, Text } from '@/utils/markdown';

// MARK: - The chapter; in dev also its editor, opened by the button or by ?edit=1
export default function ChapterContent({ book, page, text }: { book: Book; page: Chapter; text: Text }) {
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState(import.meta.env.DEV && params.get('edit') === '1');
  const setGlobalEditing = useEditingStore((s) => s.setEditing);

  useEffect(() => {
    if (params.has('edit')) setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setGlobalEditing(editing);
    return () => setGlobalEditing(false);
  }, [editing, setGlobalEditing]);

  if (import.meta.env.DEV && editing) return <ChapterEditor book={book} page={page} raw={text.raw} onClose={() => setEditing(false)} />;
  return <ChapterReadView page={page} text={text} onEdit={import.meta.env.DEV ? () => setEditing(true) : undefined} />;
}
