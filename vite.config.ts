import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from "path";
import fs from 'fs';
import ElementPlus from 'unplugin-element-plus/vite'
export default defineConfig({
  server: {
    port: 5175,
    https: {
      key: fs.readFileSync(process.env.USERPROFILE + '/Desktop/webcad/backend/cert/key.pem'),
      cert: fs.readFileSync(process.env.USERPROFILE + '/Desktop/webcad/backend/cert/cert.pem'),
    },

  },
  plugins: [
    vue({
      template: {
        compilerOptions: {
        }
      }
    }),
    ElementPlus({}),
    {
      name: "Cleaning assets folder",
      async buildStart() {
        fs.rmSync(path.resolve(__dirname, './dist/assets'), { recursive: true, force: true });
      },
      apply: 'build',
    },


  ],
  resolve: {
    alias: [
      { find: "@", replacement: path.resolve(__dirname, "src/") },
      { find: "@@", replacement: path.resolve(__dirname) },
    ],
  },
  build: {

    target: "esnext",
    minify: true,
    sourcemap: false,
    commonjsOptions: { transformMixedEsModules: true },

    emptyOutDir: false,
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      output: {
        globals: {
          vue: 'Vue',
          'element-plus': 'ElementPlus',
          '@element-plus/icons-vue': 'ElementPlusIconsVue',
        },
        manualChunks(id) {
          if (id.includes("@syncfusion")) {
            return "syncfusion";
          }
        }
      },
      onLog(level, log, defaultHandler) {
        if (log.code === 'INVALID_ANNOTATION') return
        else defaultHandler(level, log)
      },
    }
  }
})
