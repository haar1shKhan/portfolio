import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', '.next']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  {
    // Next.js route files legitimately export metadata / generateStaticParams alongside the page component.
    files: ['src/app/**/*.{js,jsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // Server code (CMS, database, auth, route handlers, scripts) runs in Node.
    files: ['src/lib/**/*.{js,jsx}', 'src/app/**/route.js', 'src/app/**/actions.js', 'src/app/**/*.js', 'scripts/**/*.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // Server-rendered CMS helpers and admin modules export helpers next to components; they don't rely on fast refresh.
    files: ['src/lib/**/*.{js,jsx}', 'src/component/cms/**', 'src/component/admin/**', 'src/component/SiteContent.jsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
