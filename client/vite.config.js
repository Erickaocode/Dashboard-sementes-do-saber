import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Redireciona /api para o backend, assim o front nao precisa saber a porta
    proxy: { '/api': 'http://localhost:3456' },
  },
});
