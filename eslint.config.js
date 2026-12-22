import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

/**
 * Architectural boundaries (see ARCHITECTURE.md §Dependency Direction).
 * Enforced with `no-restricted-imports` so violations fail `npm run lint`.
 */
const UI_LIBRARY_PATTERNS = [
  {
    group: ['@/components/ui', '@/components/ui/*'],
    message:
      'Features must use System Components from "@/components/common" instead of UI primitives.',
  },
  {
    group: ['radix-ui', '@radix-ui/*', 'sonner', 'react-day-picker', 'vaul', 'cmdk'],
    message: 'Features must not depend on UI libraries directly. Use "@/components/common".',
  },
]

const FEATURE_PATTERN = {
  group: ['@/features', '@/features/*'],
  message: 'Shared code must not depend on features.',
}

export default tseslint.config(
  {
    ignores: ['dist', 'coverage', 'node_modules', 'public/mockServiceWorker.js'],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.strict, ...tseslint.configs.stylistic],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-invalid-void-type': 'off',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['../../*'], message: 'Use the "@/" alias instead of deep relative imports.' },
          ],
        },
      ],
    },
  },
  // Features: no UI library, no deep import into another feature's internals.
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...UI_LIBRARY_PATTERNS,
            {
              group: ['@/features/*/*', '!@/features/*/index'],
              message:
                'Import another feature only through its public index (e.g. "@/features/auth").',
            },
            { group: ['../../*'], message: 'Use the "@/" alias instead of deep relative imports.' },
          ],
        },
      ],
    },
  },
  // Shared layers: must not know about features.
  {
    files: [
      'src/components/**/*.{ts,tsx}',
      'src/hooks/**/*.{ts,tsx}',
      'src/lib/**/*.{ts,tsx}',
      'src/services/**/*.{ts,tsx}',
      'src/stores/**/*.{ts,tsx}',
      'src/utils/**/*.{ts,tsx}',
      'src/types/**/*.{ts,tsx}',
      'src/constants/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: [FEATURE_PATTERN] }],
    },
  },
  // UI primitives: must not depend on System Components or anything above them.
  {
    files: ['src/components/ui/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            FEATURE_PATTERN,
            {
              group: [
                '@/components/common',
                '@/components/common/*',
                '@/components/form',
                '@/components/form/*',
                '@/components/data-table',
                '@/components/data-table/*',
              ],
              message: 'UI primitives must not depend on higher component layers.',
            },
          ],
        },
      ],
      'react-refresh/only-export-components': 'off',
    },
  },
  {
    files: ['src/test/**/*.{ts,tsx}', '**/*.test.{ts,tsx}', 'src/mocks/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  prettier,
)
