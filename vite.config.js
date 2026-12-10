import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import path from "node:path"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  server: {
    proxy: {
      // 공공데이터포털은 브라우저 직접 호출 시 CORS로 막히므로 dev 서버가 대신 호출
      "/api/er": {
        target: "https://apis.data.go.kr/B552657/ErmctInfoInqireService",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/er/, ""),
      },
    },
  },
})
