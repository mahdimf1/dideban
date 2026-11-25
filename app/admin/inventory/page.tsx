"use client"
import DataPage from "@/components/data-page"
import { adminInventory } from "@/lib/data"
import { fa } from "@/lib/format"

const wh = ["انبار مرکزی", "انبار تهران", "انبار شعبه"]
export default function Page() {
  const low = adminInventory.filter((r) => Number(r.stock) <= Number(r.min)).length
  return <DataPage fileName="inventory" title="انبار و موجودی" subtitle="موجودی هر کالا به تفکیک انبار و هشدار کمبود" statusKey="warehouse" rows={adminInventory}
    stats={[{ label: "اقلام انبار", value: fa(adminInventory.length) }, { label: "مجموع موجودی", value: fa(adminInventory.reduce((s, r) => s + Number(r.stock), 0)) }, { label: "هشدار کمبود", value: fa(low) }]}
    columns={[{ key: "id", label: "کد", kind: "id" }, { key: "name", label: "کالا" }, { key: "warehouse", label: "انبار" }, { key: "stock", label: "موجودی", kind: "stock" }, { key: "min", label: "حداقل موجودی", kind: "number" }, { key: "price", label: "قیمت واحد", kind: "money" }]}
    addLabel="ورود کالا به انبار" fields={[{ name: "name", label: "نام کالا" }, { name: "warehouse", label: "انبار", type: "select", options: wh }, { name: "stock", label: "تعداد", type: "number" }]}
    newRow={(v, n) => ({ id: `IN-${500 + n}`, name: v.name, warehouse: v.warehouse ?? wh[0], stock: Number(v.stock), min: 5, price: 0 })} />
}
