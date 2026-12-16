import { cpSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const publicDir = resolve(import.meta.dirname, 'public')
const reviewFolders = new Set(['work', 'review'])

// https://vite.dev/config/
export default defineConfig({
  input: [
    resolve(import.meta.dirname, 'index.html'),
    resolve(import.meta.dirname, 'creator/index.html'),
  ],
  build: { copyPublicDir: false },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'copy-public-assets',
      apply: 'build',
      writeBundle({ dir }) {
        if (!dir) throw new Error('A build output directory is required.')
        cpSync(publicDir, dir, {
          recursive: true,
          filter: (source) => !reviewFolders.has(relative(publicDir, source)),
        })
      },
    },
  ],
})
