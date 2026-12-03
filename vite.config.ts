import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// Frontend gọi `/api` cùng origin, Vite chuyển tiếp sang PersonalFinanceAPI.
// Cách này tránh phải bật CORS ở backend trong lúc phát triển.
// Mặc định backend chạy ở http://localhost:5041 (profile "http" trong launchSettings.json).
// Nếu chạy profile "https", đặt VITE_API_PROXY_TARGET=https://localhost:7222 trong .env.local.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_API_PROXY_TARGET || 'http://localhost:5041';

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
