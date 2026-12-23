/// <reference types="vite/client" />

// MARK: - Made by plugins/stories.ts
declare module 'virtual:books' {
  const books: { slug: string; title: string; about: string; pages: { slug: string; title: string; cover: string; minutes: number }[] }[];
  export default books;
}
