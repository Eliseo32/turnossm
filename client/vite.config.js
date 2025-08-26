import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // CORRECCIÓN: Se añade esta sección para permitir el acceso desde ngrok.
    // El punto al inicio ('.') actúa como un comodín para cualquier subdominio.
    allowedHosts: ['.ngrok-free.app'],
  }
})
