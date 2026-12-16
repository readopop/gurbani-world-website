// Build-time HTML snapshots for the site's public SEO routes.
import net from "node:net";

// Ask the OS for a free port instead of hard-coding one: fixed ports can
// already be taken in Netlify's build environment (EADDRINUSE).
const getFreePort = () =>
  new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });

const port = await getFreePort();

export default {
  pages: [
    { url: "/" },
    { url: "/about" },
    { url: "/features" },
    { url: "/learning" },
    { url: "/guide" },
    { url: "/app" },
    { url: "/about-app" },
    { url: "/contact" },
    { url: "/privacy" },
    { url: "/app-privacy-policy" },
    { url: "/terms" },
  ],
  buildDir: "dist",
  port,
  savePath: "pages",
  pageWaitTime: 500,
  pageTimeout: 30000,
  debug: false,
  autoStartOnBuild: true,
  concurrencyLimit: 1,
};
