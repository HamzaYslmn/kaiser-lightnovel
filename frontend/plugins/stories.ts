// MARK: - Vite plugin: the stories
// Reads content/stories/<book>/book.json (title, about) and its chapters/*.mdx, and gives the site:
//   • virtual:books       every book with its chapters' titles, covers and reading times
//   • import '*.mdx'      { html, raw }: the text is made into HTML here, so no markdown parser reaches the reader
//   • reader/<book>/ and reader/<book>/<chapter>   a real page each, so a shared or refreshed link opens
//   • 404.html, sitemap.xml, robots.txt

import { existsSync, readdirSync, readFileSync } from 'fs';
import { basename, join } from 'path';
import { micromark } from 'micromark';
import type { Plugin } from 'vite';

const VIRTUAL_ID = 'virtual:books';
const RESOLVED_ID = '\0' + VIRTUAL_ID;
const WORDS_A_MINUTE = 180;
const POWERS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function parse(raw: string) {
  const [, head = '', body = raw] = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/) ?? [];
  const field = (key: string) => head.match(new RegExp(`^${key}:\\s*(["']?)(.*)\\1\\s*$`, 'm'))?.[2] ?? '';
  return { title: field('title'), cover: field('cover'), body: body.trim() };
}

// MARK: - A ¹ in the text becomes a button that opens the note of that number under "Kısa Notlar"
export function toHtml(body: string): string {
  const [text, notes] = micromark(body).split(/(?=<h3>Kısa Notlar<\/h3>)/);
  if (!notes) return text;
  const count = notes.match(/<li>/g)?.length ?? 0;
  const linked = text.replace(/[⁰¹²³⁴-⁹]+/g, (mark) => {
    const n = Number([...mark].map((c) => POWERS.indexOf(c)).join(''));
    return n >= 1 && n <= count ? `<button type="button" data-note="${n}" aria-label="Not ${n}">${mark}</button>` : mark;
  });
  return `${linked}<section class="notes">${notes}</section>`;
}

function readBooks(dir: string) {
  return readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((book) => {
    const chapters = join(dir, book.name, 'chapters');
    if (!existsSync(chapters)) return { slug: book.name, title: '', about: '', pages: [] };
    const files = readdirSync(chapters).filter((f) => f.endsWith('.mdx')).map((f) => join(chapters, f));
    const pages = files.map((file) => {
      const { title, cover, body } = parse(readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
      const slug = basename(file, '.mdx');
      return {
        slug, title: title || slug, cover, body,
        minutes: Math.max(1, Math.round(body.split(/\s+/).length / WORDS_A_MINUTE)),
      };
    }).sort((a, b) => a.slug.localeCompare(b.slug, undefined, { numeric: true }));
    const card = join(dir, book.name, 'book.json');
    const { title = book.name, about = '' } = existsSync(card) ? JSON.parse(readFileSync(card, 'utf8')) as { title?: string; about?: string } : {};
    return { slug: book.name, title, about, pages };
  }).filter((b) => b.pages.length)
    .sort((a, b) => Number(b.slug === 'kaiser') - Number(a.slug === 'kaiser') || a.title.localeCompare(b.title, 'tr')); // the first book leads
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export default function stories(dir: string, siteUrl: string): Plugin {
  let dev = false;
  return {
    name: 'stories',
    enforce: 'post', // the built index.html exists only after Vite's own build plugins
    configResolved(config) { dev = config.command === 'serve'; },
    transformIndexHtml: (html) => html.replaceAll('%SITE%', siteUrl),

    resolveId(id) { if (id === VIRTUAL_ID) return RESOLVED_ID; },
    load(id) {
      if (id === RESOLVED_ID) {
        const books = readBooks(dir).map((b) => ({ ...b, pages: b.pages.map((p) => ({ ...p, body: undefined })) }));
        return `export default ${JSON.stringify(books)};`;
      }
      if (id.endsWith('.mdx')) {
        const raw = readFileSync(id, 'utf8').replace(/\r\n/g, '\n');
        return `export const html = ${JSON.stringify(toHtml(parse(raw).body))};\nexport const raw = ${dev ? JSON.stringify(raw) : '""'};`;
      }
    },
    handleHotUpdate({ file, server }) {
      const mod = file.endsWith('.mdx') && server.moduleGraph.getModuleById(RESOLVED_ID);
      if (mod) server.moduleGraph.invalidateModule(mod);
    },

    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') return this.error('index.html is missing from the bundle');
      const shell = String(index.source);
      const emit = (fileName: string, source: string) => this.emitFile({ type: 'asset', fileName, source });
      const cover = (book: string, path: string) => {
        const name = path && `/${book}/assets/${path.split('/').pop()}`;
        const file = name && Object.values(bundle).find((f) => f.type === 'asset' && f.originalFileNames.some((o) => o.endsWith(name)));
        return file ? `${siteUrl}/${file.fileName}` : '';
      };
      const urls = [`${siteUrl}/`];

      const books = readBooks(dir);
      const front = (b: (typeof books)[number]) => cover(b.slug, b.pages[0].cover);
      const person = { '@type': 'Person', name: 'hamzayslmn', url: 'https://github.com/hamzayslmn' };
      const cards = books.map((b) => ({
        '@type': 'Book', name: b.title, description: b.about, image: front(b) || undefined, url: `${siteUrl}/reader/${b.slug}/`,
        inLanguage: 'tr-TR', genre: ['Fantastik', 'Isekai'], bookFormat: 'https://schema.org/EBook', author: person,
      }));
      const site = { '@type': 'WebSite', name: 'Kaiser Dünyası', url: `${siteUrl}/`, inLanguage: 'tr-TR', author: person };
      const graph = JSON.stringify({ '@context': 'https://schema.org', '@graph': [site, ...cards] }).replace(/</g, '\\u003c');
      const pageOf = (image: string) => shell.replaceAll('%COVER%', image || front(books[0]))
        .replace('</head>', () => `  <script type="application/ld+json">${graph}</script>\n  </head>`);
      index.source = pageOf('');
      emit('404.html', pageOf(''));

      const write = (fileName: string, path: string, name: string, text: string, image: string, body: string) => {
        const url = `${siteUrl}/${path}`;
        const title = escape(name);
        const about = escape(text);
        urls.push(url);
        emit(fileName, pageOf(image)
          .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/(<link rel="canonical" href=")[^"]*/, (_m, a) => a + url)
          .replace(/(<meta property="og:url" content=")[^"]*/, (_m, a) => a + url)
          .replace(/(<meta (?:property="og|name="twitter):title" content=")[^"]*/g, (_m, a) => a + title)
          .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*/g, (_m, a) => a + about)
          .replace(/<noscript>[\s\S]*?<\/noscript>/, () => `<noscript><h1>${title}</h1>${body}</noscript>`));
      };
      for (const book of books) {
        write(`reader/${book.slug}/index.html`, `reader/${book.slug}/`, `${book.title} | Kaiser Dünyası`, book.about, front(book), `<p>${escape(book.about)}</p>`);
        for (const page of book.pages) {
          const about = page.body.replace(/^\d+ - |[*_#>]/gm, '').replace(/\s+/g, ' ').slice(0, 170).replace(/ \S*$/, '…');
          write(`reader/${book.slug}/${page.slug}.html`, `reader/${book.slug}/${page.slug}`, `${page.title} | ${book.title}`, about, cover(book.slug, page.cover) || front(book), toHtml(page.body));
        }
      }

      emit('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
        [...urls, `${siteUrl}/map/`].map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
      emit('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
    },
  };
}
