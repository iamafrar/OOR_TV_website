import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({ baseDirectory: __dirname })

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      // article bodies and CMS pages contain plain <img> from the rich-text editor
      '@next/next/no-img-element': 'off',
    },
  },
  {
    ignores: ['.next/', 'node_modules/', 'uploads/', 'prisma/migrations/'],
  },
]

export default eslintConfig
