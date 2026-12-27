import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// 5173 ya está permitido en el CORS del backend.
export default defineConfig({
  plugins: [react()],
  // Se importa bajo demanda: sin esto, Vite recarga la página la primera vez que se usa.
  optimizeDeps: { include: ['jspdf'] },
  server: { port: 5173, strictPort: true },
});
