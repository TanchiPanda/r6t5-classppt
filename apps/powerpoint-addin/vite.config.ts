import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// Office 加载项要求 https 源；开发证书需在 Windows 上信任。
export default defineConfig({
  plugins: [basicSsl()],
  server: {
    port: 3000,
    host: 'localhost',
  },
  build: {
    rollupOptions: {
      input: {
        taskpane: 'taskpane.html',
        commands: 'commands.html',
      },
    },
  },
});
