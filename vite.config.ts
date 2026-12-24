import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { library } from './src/data/library.ts'

const PUBLIC_FILES = ['manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-512.png', ...library.map((deck) => `art/${deck.id}.webp`)]

/** Writes sw.js, which stores the whole app on the phone so a game never needs the network. */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const built = Object.keys(bundle).filter((file) => !/\.(woff|map|html)$/.test(file))
      const files = ['/', ...[...built, ...PUBLIC_FILES].map((file) => `/${file}`)]
      const hash = createHash('sha256').update(files.join()).update(readFileSync('index.html'))
      for (const file of PUBLIC_FILES) hash.update(readFileSync(`public/${file}`))
      const source = readFileSync('src/sw.js', 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace("['__FILES__']", JSON.stringify(files))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig({
  plugins: [react(), offline()],
  build: { assetsInlineLimit: 0 },
  test: { include: ['src/**/*.test.ts'] },
})
