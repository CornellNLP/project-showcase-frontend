import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiProxyTarget =
    env.VITE_API_PROXY_TARGET || 'https://4300showcase.infosci.cornell.edu/api'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: apiProxyTarget,
          changeOrigin: true,
          secure: false,
          // Keep the browser session on localhost instead of the production
          // cookie domain, so refresh-token calls work during local dev.
          cookieDomainRewrite: '',
          configure: (proxy) => {
            proxy.on('proxyRes', (proxyRes) => {
              const setCookie = proxyRes.headers['set-cookie'];
              if (!setCookie) return;

              // The production cookie is Secure + SameSite=Strict. Over
              // http://localhost those attributes make the rotated refresh
              // cookie unreliable, which causes intermittent logouts.
              const rewrite = (cookie: string) =>
                cookie
                  .replace(/;\s*Secure/gi, '')
                  .replace(/;\s*SameSite=Strict/gi, '; SameSite=Lax');

              proxyRes.headers['set-cookie'] = (
                Array.isArray(setCookie) ? setCookie : [setCookie]
              ).map(rewrite);
            });
          },
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})