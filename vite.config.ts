import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // Pustaka besar dipisah agar tembolok peramban tidak batal tiap kali kode aplikasi berubah (T9.5).
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined
          if (/node_modules\/(three|three-stdlib|postprocessing|@react-three\/postprocessing)\//.test(id)) return 'three'
          if (/node_modules\/(react|react-dom|scheduler|zustand)\//.test(id)) return 'react'
          if (/node_modules\/(@react-three\/fiber|@react-three\/drei|its-fine|suspend-react)\//.test(id)) return 'r3f'
          return undefined
        },
      },
    },
  },
})
