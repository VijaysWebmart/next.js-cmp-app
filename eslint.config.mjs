import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            'axios',
            'jquery',
            'lodash',
            'moment',
            'framer-motion',
            'motion',
            'gsap',
            'lenis',
            'swiper',
            'aos',
            'styled-components',
            '@emotion/react',
            '@emotion/styled',
            '@mui/material',
            '@chakra-ui/react',
            '@mantine/core',
            'antd',
            'bootstrap',
          ].map((name) => ({
            name,
            message: 'This dependency is restricted. See docs/decisions.md.',
          })),
        },
      ],
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'playwright-report/**',
    'test-results/**',
    '.lighthouseci/**',
    'src/payload-types.ts',
    'src/app/(payload)/**',
    'src/migrations/**',
  ]),
])
