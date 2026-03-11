import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import VueRouter from 'vue-router/vite';
import Vue from '@vitejs/plugin-vue';
import VueJsx from '@vitejs/plugin-vue-jsx';
import UnoCSS from 'unocss/vite';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import PostcssPresetEnv from 'postcss-preset-env';
import { TDesignResolver } from '@tdesign-vue-next/auto-import-resolver';
import { VueRouterAutoImports } from 'vue-router/unplugin';

export default defineConfig({
    resolve: { alias: { '@': resolve(__dirname, './src') } },
    plugins: [
        VueRouter({
            dts: 'src/types/router.d.ts',
            importMode: 'sync',
            extensions: ['.page.vue'],
        }),
        Vue(),
        VueJsx(),
        UnoCSS(),
        Components({
            dts: 'src/types/auto-components.d.ts',
            resolvers: [TDesignResolver({ library: 'vue-next' })],
        }),
        AutoImport({
            dts: 'src/types/auto-imports.d.ts',
            imports: ['vue', 'vue-router', 'pinia', '@vueuse/core', VueRouterAutoImports],
            resolvers: [TDesignResolver({ library: 'vue-next' })],
            dirs: ['src/composables', 'src/stores', 'src/utils', 'src/api'],
        }),
    ],
    css: { postcss: { plugins: [PostcssPresetEnv()] } },
    build: {
        minify: 'terser',
        terserOptions: { compress: { drop_console: true, drop_debugger: true } },
        rollupOptions: {
            output: {
                chunkFileNames: 'static/js/[name]-[hash].js',
                entryFileNames: 'static/js/[name]-[hash].js',
                assetFileNames: 'static/[ext]/[name]-[hash].[ext]',
            },
        },
    },
    server: {
        host: true,
        cors: true,
        proxy: {
            '/api': {
                target: 'https://api.github.com',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api/, ''),
            },
        },
    },
});
