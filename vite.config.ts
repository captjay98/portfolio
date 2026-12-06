import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { cloudflare } from '@cloudflare/vite-plugin'
import viteReact from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart({
      srcDirectory: 'app',
    }),
    viteReact(),
  ],
  resolve: {
    tsconfigPaths: true,
    alias: {
      '@app': resolve(import.meta.dirname, './app'),
      '@': resolve(import.meta.dirname, './app'),
    },
  },
  server: {
    port: 3001,
    strictPort: true,
    watch: {
      ignored: ['**/.wrangler/**'],
    },
  },
  preview: {
    port: 3001,
    strictPort: true,
  },
})
