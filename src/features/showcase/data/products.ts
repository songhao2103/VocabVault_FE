/** Deterministic sample data for the client-side DataTable demo. */
export type ProductCategory = 'electronics' | 'office' | 'furniture' | 'food'

export interface Product {
  id: string
  sku: string
  name: string
  category: ProductCategory
  price: number
  stock: number
  updatedAt: string
  description: string
}

export const CATEGORY_OPTIONS = [
  { label: 'Điện tử', value: 'electronics' },
  { label: 'Văn phòng phẩm', value: 'office' },
  { label: 'Nội thất', value: 'furniture' },
  { label: 'Thực phẩm', value: 'food' },
] as const satisfies readonly { label: string; value: ProductCategory }[]

const NAMES: Record<ProductCategory, string[]> = {
  electronics: ['Tai nghe', 'Bàn phím', 'Chuột không dây', 'Màn hình 27"', 'Loa Bluetooth'],
  office: ['Bút bi', 'Giấy A4', 'Kẹp tài liệu', 'Sổ tay', 'Bìa còng'],
  furniture: ['Ghế xoay', 'Bàn làm việc', 'Tủ hồ sơ', 'Kệ sách', 'Đèn bàn'],
  food: ['Cà phê hạt', 'Trà xanh', 'Bánh quy', 'Nước suối', 'Hạt điều'],
}

const CATEGORIES = Object.keys(NAMES) as ProductCategory[]

export function generateProducts(count = 120): Product[] {
  return Array.from({ length: count }, (_, i) => {
    const category = CATEGORIES[i % CATEGORIES.length] as ProductCategory
    const base = NAMES[category][i % 5] ?? 'Sản phẩm'
    return {
      id: `p-${i + 1}`,
      sku: `SKU-${String(i + 1).padStart(4, '0')}`,
      name: `${base} ${Math.floor(i / 20) + 1}`,
      category,
      price: ((i * 7919) % 4_950_000) + 50_000,
      stock: (i * 37) % 250,
      updatedAt: new Date(Date.UTC(2026, (i * 3) % 12, (i % 27) + 1)).toISOString(),
      description: `Mô tả chi tiết cho ${base.toLowerCase()}: thông số, bảo hành, nhà cung cấp.`,
    }
  })
}
