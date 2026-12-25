/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Windows: shells such as Git Bash report the cwd with a lowercase drive letter
// ("c:\..."). Vitest then loads two copies of itself ("failed to find the runner").
// A fixed root with an uppercase drive letter avoids it.
const rootDir = import.meta.dirname.replace(/^[a-z]:/, (drive) => drive.toUpperCase())

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '')

  return {
    root: rootDir,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': path.resolve(rootDir, './src') },
    },
    build: {
      // Only lazily-loaded chunks (exceljs, msw) exceed 500 kB; they never block first load.
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        output: {
          // Long-term cacheable vendor chunks. Lazy libs (exceljs, msw) stay separate.
          codeSplitting: {
            groups: [
              {
                name: 'vendor-react',
                test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
                priority: 30,
              },
              {
                name: 'vendor-ui',
                test: /node_modules[\\/](radix-ui|@radix-ui|cmdk|sonner|react-day-picker|lucide-react)[\\/]/,
                priority: 20,
              },
              {
                name: 'vendor-data',
                test: /node_modules[\\/](@tanstack|zustand|axios|zod|react-hook-form|@hookform|date-fns)[\\/]/,
                priority: 10,
              },
            ],
          },
        },
      },
    },
    server: {
      port: Number(env.VITE_DEV_PORT ?? 5173),
      proxy: env.VITE_DEV_PROXY_TARGET
        ? {
            '/api': {
              target: env.VITE_DEV_PROXY_TARGET,
              changeOrigin: true,
              secure: false,
            },
          }
        : undefined,
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
      include: ['src/**/*.{test,spec}.{ts,tsx}'],
      env: {
        VITE_APP_ENV: 'development',
        VITE_API_BASE_URL: '/api',
        VITE_ENABLE_MOCK_API: 'true',
        VITE_GOOGLE_CLIENT_ID: 'test-client-id',
      },
    },
  }
})
