"use client"

import { useState } from "react"
import { Field, Modal, useAction } from "@/components/admin/kit"
import { apiSend } from "@/lib/client-api"
import { categoryList } from "@/lib/catalog-meta"

export type AdminProduct = {
  id: number; name: string; sku: string | null; price: number; stock: number; image_url: string | null
  description: string; category: string; brand: string; badge: string; kind: string
}

export function ProductDialog({ product, onClose, onSaved }: { product: AdminProduct | null; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState({
    name: product?.name ?? "", price: String(product?.price ?? ""), stock: "0", sku: product?.sku ?? "", category: product?.category || categoryList[0],
    brand: product?.brand ?? "", description: product?.description ?? "", image_url: product?.image_url ?? "",
  })
  const a = useAction(onSaved)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const body = { name: f.name, price: Number(f.price), sku: f.sku, category: f.category, brand: f.brand, description: f.description, image_url: f.image_url }
    void a.run(() => (product ? apiSend("PATCH", `/api/admin/products/${product.id}`, body) : apiSend("POST", "/api/admin/products", { ...body, stock: Number(f.stock) })))
  }
  return (
    <Modal title={product ? "ویرایش محصول" : "افزودن محصول"} onClose={onClose}>
      <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
        <Field id="pn" label="نام کالا"><input id="pn" required value={f.name} onChange={set("name")} /></Field>
        <Field id="pp" label="قیمت (تومان)"><input id="pp" type="number" min={0} required value={f.price} onChange={set("price")} /></Field>
        {!product && <Field id="ps" label="موجودی اولیه"><input id="ps" type="number" min={0} value={f.stock} onChange={set("stock")} /></Field>}
        <Field id="pk" label="کد کالا (SKU)"><input id="pk" dir="ltr" value={f.sku} onChange={set("sku")} /></Field>
        <Field id="pc" label="دسته‌بندی"><select id="pc" value={f.category} onChange={set("category")}>{categoryList.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field id="pb" label="برند"><input id="pb" value={f.brand} onChange={set("brand")} /></Field>
        <Field id="pi" label="آدرس تصویر"><input id="pi" dir="ltr" value={f.image_url} onChange={set("image_url")} placeholder="/images/products/..." /></Field>
        <Field id="pd" label="توضیحات"><textarea id="pd" rows={3} value={f.description} onChange={set("description")} /></Field>
        {a.error && <em className="fm-err" role="alert">{a.error}</em>}
        <button type="submit" className="button primary-button" disabled={a.busy}>ذخیره</button>
      </form>
    </Modal>
  )
}

export function StockDialog({ product, onClose, onSaved }: { product: AdminProduct; onClose: () => void; onSaved: () => void }) {
  const [mode, setMode] = useState<"delta" | "set">("delta")
  const [value, setValue] = useState("")
  const [reason, setReason] = useState("ورود کالا")
  const a = useAction(onSaved)
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const n = Number(value)
    void a.run(() => apiSend("PATCH", `/api/admin/products/${product.id}`, mode === "delta" ? { stock_delta: n, reason } : { stock_set: n, reason }))
  }
  return (
    <Modal title={`موجودی: ${product.name}`} onClose={onClose}>
      <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
        <p className="pg-note">موجودی فعلی: <b>{product.stock}</b></p>
        <Field id="sm" label="نوع تغییر"><select id="sm" value={mode} onChange={(e) => setMode(e.target.value as "delta" | "set")}><option value="delta">افزایش یا کاهش (مثلاً 5 یا -2)</option><option value="set">تنظیم مقدار نهایی (انبارگردانی)</option></select></Field>
        <Field id="sv" label="مقدار"><input id="sv" type="number" required value={value} onChange={(e) => setValue(e.target.value)} /></Field>
        <Field id="sr" label="دلیل"><select id="sr" value={reason} onChange={(e) => setReason(e.target.value)}><option>ورود کالا</option><option>انبارگردانی</option><option>خرابی یا مرجوعی</option><option>اصلاح اشتباه</option></select></Field>
        {a.error && <em className="fm-err" role="alert">{a.error}</em>}
        <button type="submit" className="button primary-button" disabled={a.busy}>ثبت</button>
      </form>
    </Modal>
  )
}
