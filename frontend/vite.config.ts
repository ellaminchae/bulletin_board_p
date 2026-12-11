import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    // 백엔드 CORS가 이 주소(http://localhost:5173)만 허락하므로 포트를 고정한다.
    // strictPort: 5173이 이미 쓰이고 있으면 다른 포트로 바꾸지 않고 에러를 낸다.
    port: 5173,
    strictPort: true,
  },
});
