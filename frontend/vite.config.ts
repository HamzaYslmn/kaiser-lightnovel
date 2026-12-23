import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import coverOptimize from './plugins/cover-optimize'
import mdxEditor from './plugins/mdx-editor'
import offline from './plugins/offline'
import stories from './plugins/stories'

// MARK: - The address lives here only; it follows the repository's name on GitHub Pages
const SITE = 'https://hamzayslmn.github.io/kaiser-lightnovel'
const STORIES = path.resolve(__dirname, '../content/stories')

export default defineConfig({
  base: new URL(SITE).pathname + '/',
  plugins: [react(), tailwindcss(), mdxEditor(STORIES), stories(STORIES, SITE), offline(), coverOptimize()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: { port: Number(process.env.PORT) || 5173, fs: { allow: ['..'] } },
})
