import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8'))
const appVersion = packageJson.version

// https://vite.dev/config/
export default defineConfig({
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(appVersion)
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'gametracker-html-version',
      transformIndexHtml(html) {
        return html.replaceAll('%APP_VERSION%', appVersion)
      }
    }
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{js,jsx}']
  },
})
