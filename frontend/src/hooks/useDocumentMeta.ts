import { useEffect } from 'react';

// MARK: - Title and canonical address on route change.
// The rest of the head is written into each page at build time (plugins/stories.ts).
export function useDocumentMeta(title: string) {
  useEffect(() => {
    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', location.origin + location.pathname);
  }, [title]);
}
