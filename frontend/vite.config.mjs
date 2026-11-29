import {defineConfig} from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue(), {
    name: 'paperwatch-development-entry',
    apply: 'serve',
    transformIndexHtml: {order:'pre', handler:html=>html.replace('/assets/app.js','/main.ts').replace('/assets/style.css','/style.css')}
  }],
  define: {'process.env.NODE_ENV': JSON.stringify('production')},
  build: {
    lib: {entry:'main.ts', formats:['es'], fileName:()=>'app.js'},
    rollupOptions:{output:{inlineDynamicImports:true}},
    minify:true
  },
  server:{host:'127.0.0.1', proxy:{'/api':'http://127.0.0.1:8000'}}
})
