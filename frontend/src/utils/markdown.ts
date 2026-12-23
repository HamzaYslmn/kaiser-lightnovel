// MARK: - The books and their chapters (plugins/stories.ts reads them from content/stories/)
import catalog from 'virtual:books';

export type Chapter = (typeof catalog)[number]['pages'][number];
export type Book = (typeof catalog)[number];
export type Text = { html: string; raw: string };

const ROOT = '../../../content/stories/';
const texts = import.meta.glob<Text>('../../../content/stories/*/chapters/*.mdx');
const images = import.meta.glob<string>('../../../content/stories/*/assets/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' });

export const books: Book[] = catalog.map((b) => ({
  ...b,
  pages: b.pages.map((p) => ({ ...p, cover: images[`${ROOT}${b.slug}/assets/${p.cover.split('/').pop()}`] ?? '' })),
}));

export const loadText = (book: string, chapter: string): Promise<Text> => texts[`${ROOT}${book}/chapters/${chapter}.mdx`]();

// "Bölüm 4: Kıvılcım" → ["Bölüm 4", "Kıvılcım"]
export function splitTitle(title: string): [string, string] {
  const [no, ...name] = title.split(': ');
  return name.length ? [no, name.join(': ')] : ['', title];
}

// MARK: - Dev only: save raw MDX back to disk through plugins/mdx-editor.ts
export async function savePageRaw(bookSlug: string, pageSlug: string, content: string): Promise<void> {
  if (!import.meta.env.DEV) throw new Error('Editing is only allowed in dev');
  const res = await fetch('/__save-mdx', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookSlug, pageSlug, content }),
  });
  if (!res.ok) throw new Error(`Save failed: ${res.status} ${await res.text()}`);
}

// MARK: - Dev only: the next chapter's file, with a starter text
export async function createNextChapter(book: Book): Promise<string> {
  const n = book.pages.length + 1;
  await savePageRaw(book.slug, `chapter${n}`, `---\ntitle: "Bölüm ${n}: "\ncover: "/assets/chapter-${n}.png"\n---\n\n...\n`);
  return `chapter${n}`;
}
