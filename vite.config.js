import { defineConfig } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function rewritePublicAssetPathsPlugin() {
  let outDir = '';

  return {
    name: 'rewrite-public-assets-paths',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const files = [];

      async function walk(currentPath) {
        const entries = await fs.readdir(currentPath, { withFileTypes: true });

        for (const entry of entries) {
          const fullPath = path.join(currentPath, entry.name);
          if (entry.isDirectory()) {
            await walk(fullPath);
            continue;
          }

          if (/\.(html|js|css)$/i.test(entry.name)) {
            files.push(fullPath);
          }
        }
      }

      await walk(outDir);

      await Promise.all(
        files.map(async (filePath) => {
          const content = await fs.readFile(filePath, 'utf-8');
          const normalized = content.replace(/(^|[="'\(])\/assets\//g, '$1./assets/');

          if (normalized !== content) {
            await fs.writeFile(filePath, normalized, 'utf-8');
          }
        })
      );
    },
  };
}

export default defineConfig(({ mode }) => ({
  root: './',
  base: './',
  publicDir: 'public',
  server: {
    port: 3000,
    open: true,
    host: true
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    minify: 'esbuild',
    cssMinify: true,
    rollupOptions: {
      input: {
        index: path.resolve(__dirname, 'index.html'),
        categoria: path.resolve(__dirname, 'categoria.html'),
        produto: path.resolve(__dirname, 'produto.html'),
        login: path.resolve(__dirname, 'login.html'),
        cadastro: path.resolve(__dirname, 'cadastro.html'),
        sacola: path.resolve(__dirname, 'sacola.html')
      }
    }
  },
  esbuild: mode === 'production'
    ? {
        pure: ['console.log', 'console.info', 'console.debug']
      }
    : undefined,
  optimizeDeps: {
    include: ['jquery']
  },
  plugins: [rewritePublicAssetPathsPlugin()],
  resolve: {
    alias: {
      jquery: path.resolve(__dirname, 'node_modules/jquery/dist/jquery.js'),
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@styles': path.resolve(__dirname, './src/styles')
    }
  }
}));
