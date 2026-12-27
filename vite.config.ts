import {defineConfig} from 'vite'
import {fileURLToPath} from 'node:url'
import tailwind from '@tailwindcss/vite'
import {traceSample} from './scripts/trace'
import react from '@vitejs/plugin-react'

const scratch=fileURLToPath(new URL('./tmp/',import.meta.url)).replaceAll('\\','/')+'**'
export default defineConfig(({mode})=>({
  base:'./',
  optimizeDeps:{entries:['index.html']},
  server:{fs:{deny:['.env','.env.*','*.{crt,pem,key,pfx,pdf,xz,tar}','**/.git/**',scratch,'**/tmp/**','**/*.local.html']},watch:{ignored:[scratch]}},
  plugins:[react(),tailwind(),traceSample()],
  resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}},
  build:{
    outDir:mode==='offline'?'tmp/standalone':'dist',
    target:'es2022',assetsInlineLimit:mode==='offline'?360000:12000,cssCodeSplit:false,
    modulePreload:mode==='offline'?false:{polyfill:false},
    chunkSizeWarningLimit:mode==='offline'?6600:3000,
    rollupOptions:{output:mode==='offline'?{inlineDynamicImports:true}:{
      manualChunks(id:string){
        if(id.includes('pdfjs-dist')||id.includes('.css')||id.includes('.woff'))return
        if(id.includes('/node_modules/'))return 'ui'
      }
    }}
  }
}))
