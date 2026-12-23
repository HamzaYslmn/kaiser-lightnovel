import { memo } from 'react';
import { Pencil } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';
import { splitTitle, type Chapter, type Text } from '@/utils/markdown';

function ChapterReadView({ page, text, onEdit }: { page: Chapter; text: Text; onEdit?: () => void }) {
  const [no, name] = splitTitle(page.title);
  return (
    <>
      {page.cover && (
        <OptimizedImage src={page.cover} alt="" width={1024} height={1024} className="mb-8 aspect-video w-full rounded-xl object-cover" />
      )}
      <div className="mb-8">
        <p className="flex items-center gap-3 text-sm text-(--muted)">
          {no}
          <span>{page.minutes} dk</span>
          {onEdit && (
            <button type="button" onClick={onEdit} title="Edit this chapter (dev only)" className="ml-auto flex items-center gap-1.5 rounded-full bg-(--fill) px-3 py-1.5 text-xs">
              <Pencil size={12} />
              Edit
            </button>
          )}
        </p>
        <h1 className="title mt-1 text-4xl sm:text-5xl">{name}</h1>
      </div>
      {/* the text is the repository's own, made into HTML at build time (plugins/stories.ts) */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: text.html }} />
    </>
  );
}

export default memo(ChapterReadView);
