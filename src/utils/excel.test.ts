import { describe, expect, it } from 'vitest'
import { buildSheetMatrix } from './excel'

describe('buildSheetMatrix', () => {
  it('maps rows with keys and accessor functions', () => {
    const rows = [{ name: 'A', price: 10, tags: ['x'] }]
    const matrix = buildSheetMatrix(
      [
        { header: 'Tên', accessor: 'name' },
        { header: 'Giá x2', accessor: (row) => row.price * 2 },
        { header: 'Tags', accessor: 'tags' },
      ],
      rows,
    )
    expect(matrix).toEqual([
      ['Tên', 'Giá x2', 'Tags'],
      ['A', 20, 'x'],
    ])
  })
})
