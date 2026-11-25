"use client"
import DataPage from "@/components/data-page"
import { categoryList, products } from "@/lib/data"
import { fa } from "@/lib/format"

export default function Page() {
  const rows = products.map((p) => ({ id: p.sku, name: p.name, brand: p.brand, category: p.category, price: p.price, stock: p.stock, min: 5, state: p.stock > 0 ? "فعال" : "ناموجود" }))
  return <DataPage fileName="products" title="محصولات" subtitle="کالاها، قیمت‌ها و وضعیت نمایش در فروشگاه" tones={{ "فعال": "green", "ناموجود": "red" }} statusKey="category" rows={rows}
    stats={[{ label: "تعداد کالا", value: fa(rows.length) }, { label: "دسته‌بندی‌ها", value: fa(categoryList.length) }, { label: "کالاهای رو به اتمام", value: fa(rows.filter((r) => r.stock <= 5).length) }]}
    columns={[{ key: "id", label: "کد کالا", kind: "id" }, { key: "name", label: "نام کالا" }, { key: "brand", label: "برند" }, { key: "category", label: "دسته" }, { key: "price", label: "قیمت", kind: "money" }, { key: "stock", label: "موجودی", kind: "stock" }, { key: "state", label: "وضعیت", kind: "status" }]}
    addLabel="افزودن محصول" fields={[{ name: "name", label: "نام کالا" }, { name: "brand", label: "برند" }, { name: "category", label: "دسته‌بندی", type: "select", options: categoryList }, { name: "price", label: "قیمت (تومان)", type: "number" }, { name: "stock", label: "موجودی", type: "number" }]}
    newRow={(v, n) => ({ id: `NEW-${100 + n}`, name: v.name, brand: v.brand, category: v.category ?? categoryList[0], price: Number(v.price), stock: Number(v.stock), min: 5, state: "فعال" })} />
}
