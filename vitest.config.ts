import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
    resolve: {
        tsconfigPaths: true
    },
    test: {
        globals: true,
        projects: [
            {
                extends: true,
                test: {
                    name: 'lib',
                    environment: 'node',
                    include: ['lib/**/*.test.ts', 'app/**/*.helpers.test.ts'],
                },
            },
            {
                extends: true,
                plugins: [react()],
                test: {
                    name: 'ui',
                    environment: 'jsdom',
                    include: ['**/*.test.tsx'],
                    exclude: ['node_modules/**'],
                    setupFiles: ['./vitest.setup.ts'],
                },
            },
        ],
    },
})