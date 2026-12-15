import { defineConfig } from 'vite';

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: Object.fromEntries(['/config', '/students', '/login', '/register'].map(
      path => [path, 'http://127.0.0.1:8080']
    ))
  }
});
