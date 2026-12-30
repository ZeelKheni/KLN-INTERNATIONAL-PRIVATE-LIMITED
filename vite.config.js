import path from 'path'
import fs from 'fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// GitHub Pages knows only real files. Without these copies, a link to /products opens a 404 page.
const pageCopies = () => ({
  name: 'page-copies',
  closeBundle() {
    const out = path.resolve(__dirname, 'dist')
    const index = path.join(out, 'index.html')
    if (!fs.existsSync(index)) return
    for (const page of ['products', 'brands', 'spiroma', 'about-us', 'contact', 'brochures-certificates', 'printers-scanners', 'detergent-bleach']) {
      fs.mkdirSync(path.join(out, page), { recursive: true })
      fs.copyFileSync(index, path.join(out, page, 'index.html'))
    }
    fs.copyFileSync(index, path.join(out, '404.html'))
  },
})

export default defineConfig(({ mode }) => ({
  plugins: [react(), mode !== 'preview' && pageCopies()],
  assetsInclude: ['**/*.glb', '**/*.mp4'],
  base: mode === 'preview' ? './' : '/',
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
}))
