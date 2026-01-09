import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
    optimizeDeps: { exclude: ['pyodide'] },
    plugins: [react(), tailwindcss()],
    base: './',
    build: {
        outDir: 'dist-react',
    },
    define: {
        '__APP_VERSION__': JSON.stringify(process.env.npm_package_version),
    },
    server: {
        port: 24601,
        strictPort: true,
    },
})
