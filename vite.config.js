import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import rendela from '@rendela/vite'

// Run the pre-renderer once, and only after a successful bundle. Otherwise a
// failed build still starts its local server, which hides the real error
// behind an EADDRINUSE crash.
function safeRendela() {
  const plugin = rendela()
  let started = false
  let failed = false
  return {
    ...plugin,
    buildEnd(error) {
      if (error) failed = true
    },
    renderError() {
      failed = true
    },
    closeBundle(error) {
      if (error || failed || started) return
      started = true
      return plugin.closeBundle.call(this)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), safeRendela()],
})
