import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

// MARK: - A native dialog: from the bottom on a phone, in the middle on a wide screen
export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }} className="sheet">
      <div className="px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="title text-xl">{title}</h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Kapat" className="flex size-11 items-center justify-center rounded-full text-(--muted) hover:bg-(--fill)">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
