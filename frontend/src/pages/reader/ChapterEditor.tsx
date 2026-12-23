// MARK: - ChapterEditor (dev-only)
// Owns all draft state for a chapter (title + body) and renders the inline
// editor UI: editable title in place of the <h2>, prose-styled body editor
// with a custom thick blinking cyan caret, and Save / Cancel actions.

import { useCallback, useState } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import SmartField from '@/pages/reader/SmartField';
import { setFrontmatterValue, splitFrontmatter } from '@/pages/reader/frontmatter';
import { savePageRaw, type Book, type Chapter } from '@/utils/markdown';

export default function ChapterEditor({ book, page, raw, onClose }: {
  book: Book; page: Chapter; raw: string; onClose: () => void;
}) {
  const { frontmatter, body } = splitFrontmatter(raw);
  const initialTitle = page.title;

  const [titleDraft, setTitleDraft] = useState(initialTitle);
  const [bodyDraft, setBodyDraft] = useState(body);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = titleDraft !== initialTitle || bodyDraft !== body;

  const onCancel = useCallback(() => {
    setTitleDraft(initialTitle);
    setBodyDraft(body);
    setError(null);
    onClose();
  }, [initialTitle, body, onClose]);

  const onSave = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const fm = frontmatter
        ? setFrontmatterValue(frontmatter, 'title', titleDraft)
        : `---\ntitle: "${titleDraft.replace(/"/g, '\\"')}"\n---`;
      const merged = `${fm}\n${bodyDraft.replace(/^\n+/, '')}`;
      await savePageRaw(book.slug, page.slug, merged);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }, [bodyDraft, titleDraft, frontmatter, book.slug, page.slug, onClose]);

  return (
    <section className="py-6">
      {page.cover && (
        <div className="mb-8 overflow-hidden rounded-2xl border border-white/[0.08] shadow-2xl">
          <img
            src={page.cover}
            alt={titleDraft}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>
      )}
      <div className="title mb-8 text-4xl">
        <SmartField
          value={titleDraft}
          onChange={setTitleDraft}
          placeholder="Chapter title"
        />
      </div>
      <div className="prose">
        <SmartField
          multiline
          value={bodyDraft}
          onChange={setBodyDraft}
          style={{ minHeight: '40vh' }}
        />
      </div>
      <div className="mt-6 flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
        {error && <p className="mr-auto text-xs text-red-400">{error}</p>}
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-full px-4 py-2 text-sm font-medium text-[var(--muted)] transition-colors hover:bg-white/[0.06] disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving || !dirty}
          className="flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {saving ? <LoaderCircle size={14} className="animate-spin" /> : <Save size={14} />}
          Save
        </button>
      </div>
    </section>
  );
}
