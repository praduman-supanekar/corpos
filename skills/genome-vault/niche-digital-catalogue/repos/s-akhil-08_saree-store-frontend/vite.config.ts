import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import viteCompression from 'vite-plugin-compression'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'
import { defineConfig } from 'vite'

const compressionPlugin = (viteCompression as any).default || viteCompression
const imageOptimizerPlugin = (ViteImageOptimizer as any).default || ViteImageOptimizer

export default defineConfig({
  envPrefix: ['VITE_', 'PRIMARY_', 'SECONDARY_', 'SITE_'],
  plugins: [
    react(), 
    tailwindcss(),
    imageOptimizerPlugin({
      png: { quality: 80 },
      jpeg: { quality: 80 },
      webp: { quality: 80 },
      avif: { quality: 75 },
    }),
    compressionPlugin({
      algorithm: 'gzip',
      ext: '.gz',
      threshold: 1024,
    }),
    compressionPlugin({
      algorithm: 'brotliCompress',
      ext: '.br',
      threshold: 1024,
    }),
  ],
  server: {
    allowedHosts: true,
    proxy: {
      '/api/auth/verify-otp': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api/auth/resend-otp': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api/auth/forgot-password': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api/auth/verify-forgot-otp': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api/auth/reset-password': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api/auth/change-mobile': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api/auth/change-email': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api/auth/confirm-change': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api/auth/register': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api/consultation': { target: 'https://backend-application-beta.vercel.app', changeOrigin: true, secure: false },
      '/api': { target: 'https://backend-application-q9i2.onrender.com', changeOrigin: true, secure: false },
    },
  },
  build: {
    target: 'esnext',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'react-core';
          }
          if (id.includes('node_modules/react-router-dom/')) {
            return 'react-router';
          }
          if (id.includes('node_modules/framer-motion/')) {
            return 'framer-motion';
          }
          if (id.includes('node_modules/lucide-react/')) {
            return 'lucide-react';
          }
          if (id.includes('node_modules/ogl/')) {
            return 'ogl-webgl';
          }
        },
      },
    },
  },
})