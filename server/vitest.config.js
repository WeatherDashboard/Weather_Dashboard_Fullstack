import { loadEnvFile } from 'node:process'
import { defineConfig } from 'vitest/config'

loadEnvFile('.env.test')

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    globalSetup: './tests/globalSetup.js',
    fileParallelism: false,
  },
})
