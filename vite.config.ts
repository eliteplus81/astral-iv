import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { mixamoRuntimePlugin } from './scripts/mixamoRuntimePlugin.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), mixamoRuntimePlugin()],
})
