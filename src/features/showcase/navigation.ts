import { Component, FormInput, LibraryBig, Table2 } from 'lucide-react'
import type { NavItem } from '@/types/navigation'

/** Nested navigation example (group with children). */
export const showcaseNavItems: NavItem[] = [
  {
    id: 'showcase',
    label: 'Thư viện UI',
    icon: LibraryBig,
    children: [
      {
        id: 'showcase-components',
        label: 'Components',
        icon: Component,
        path: '/showcase/components',
      },
      { id: 'showcase-forms', label: 'Forms', icon: FormInput, path: '/showcase/forms' },
      { id: 'showcase-table', label: 'DataTable', icon: Table2, path: '/showcase/data-table' },
    ],
  },
]
