import { defineConfig } from 'cypress'

// Runs against the built site: `npm run build`, then `npm run preview` (port 4321), then `npm test`.
export default defineConfig({
  e2e: {
    baseUrl: 'http://127.0.0.1:4321',
    supportFile: false,
    video: false,
    viewportWidth: 1280,
    viewportHeight: 800,
  },
})
