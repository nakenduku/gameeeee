import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const require = createRequire(import.meta.url)

// Resolve Phaser's pre-built browser dist to avoid phaser3spectorjs dependency
const phaserDir = path.dirname(require.resolve('phaser/package.json'))
const phaserBrowserDist = path.join(phaserDir, 'dist', 'phaser.js')

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Point 'phaser' to the pre-built browser bundle (no phaser3spectorjs dep)
      phaser: phaserBrowserDist,
      // Mock the spector debug dep so it never breaks builds
      phaser3spectorjs: path.join(__dirname, 'src/mocks/phaser3spectorjs.js'),
    },
  },
  optimizeDeps: {
    include: ['phaser'],
    exclude: [],
  },
  build: {
    commonjsOptions: {
      include: [/phaser/, /node_modules/],
      transformMixedEsModules: true,
    },
  },
})
