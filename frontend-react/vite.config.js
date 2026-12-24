import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite = the dev server (`npm run dev`, http://localhost:5173) and the
// production bundler (`npm run build` -> dist/).
// The React plugin compiles JSX and enables fast refresh while editing.
// Values in frontend-react/.env that start with VITE_ (VITE_BACKEND_BASE_API)
// are made available to the code as import.meta.env.VITE_...
// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
})
