"use client"

import { useMemo, useState } from "react"
import { Download, Plus, Search, Trash2, X } from "lucide-react"
import { downloadCsv, fa } from "@/lib/format"

export type Row = Record<string, string | number>
export type Col = { key: string; label: string; kind?: "text" | "money" | "status" | "id" | "stock" | "number" }
export type Field = { name: string; label: string; type?: "text" | "number" | "select"; options?: string[] }
export type Stat = { label: string; value: string }

type Props = {
  title: string
  subtitle: string
  stats?: Stat[]
  columns: Col[]
  rows: Row[]
  tones?: Record<string, string>
  statusKey?: string
  fields?: Field[]
  addLabel?: string
  newRow?: (values: Record<string, string>, count: number) => Row
  fileName: string
}

export default function DataPage({ title, subtitle, stats, columns, rows: initial, tones = {}, statusKey, fields, addLabel = "افزودن", newRow, fileName }: Props) {
  const [rows, setRows] = useState<Row[]>(initial)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("همه")
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState<Record<string, string>>({})

  const statuses = useMemo(() => (statusKey ? ["همه", ...Array.from(new Set(rows.map((r) => String(r[statusKey]))))] : []), [rows, statusKey])
  const shown = useMemo(
    () =>
      rows.filter(
        (r) =>
          (status === "همه" || !statusKey || r[statusKey] === status) &&
          Object.values(r).join(" ").toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [rows, query, status, statusKey],
  )

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!newRow) return
    setRows([newRow(values, rows.length), ...rows])
    setValues({})
    setOpen(false)
  }

  function cell(col: Col, row: Row) {
    const v = row[col.key]
    switch (col.kind) {
      case "money": return <b>{fa(Number(v))} <small>تومان</small></b>
      case "number": return fa(Number(v))
      case "id": return <span className="order-id">{String(v)}</span>
      case "status": return <span className={`order-status status-${tones[String(v)] ?? "blue"}`}>{String(v)}</span>
      case "stock": {
        const low = Number(v) <= Number(row.min ?? 0)
        return <span className={`dp-stock ${low ? "dp-low" : ""}`}>{fa(Number(v))}{low && " · کمبود"}</span>
      }
      default: return String(v)
    }
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div><h1>{title}</h1><p>{subtitle}</p></div>
        <div className="heading-actions">
          <button className="button secondary-button" type="button" onClick={() => downloadCsv(`${fileName}.csv`, shown, columns)}><Download size={16} />خروجی اکسل</button>
          {fields && newRow && <button className="button primary-button" type="button" onClick={() => setOpen(true)}><Plus size={16} />{addLabel}</button>}
        </div>
      </div>
      {stats && (
        <section className="stats-grid" aria-label="خلاصه">
          {stats.map((s) => <article className="stat-card" key={s.label}><div className="stat-head"><span>{s.label}</span></div><div className="stat-value">{s.value}</div></article>)}
        </section>
      )}
      <article className="panel orders-section">
        <div className="panel-heading orders-heading">
          <div><h2>{title}</h2><p>{fa(shown.length)} مورد</p></div>
          <div className="dp-tools">
            {statusKey && (
              <select className="dp-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="فیلتر وضعیت">
                {statuses.map((s) => <option key={s}>{s}</option>)}
              </select>
            )}
            <label className="table-search"><Search size={15} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جستجو..." aria-label="جستجو در جدول" /></label>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr>{columns.map((c) => <th key={c.key} scope="col">{c.label}</th>)}<th scope="col"><span className="sr-only">عملیات</span></th></tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={String(r.id)}>
                  {columns.map((c) => <td key={c.key}>{cell(c, r)}</td>)}
                  <td><button type="button" className="dp-del" aria-label={`حذف ${r.id}`} onClick={() => setRows(rows.filter((x) => x.id !== r.id))}><Trash2 size={15} /></button></td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={columns.length + 1} className="dp-empty">موردی پیدا نشد.</td></tr>}
            </tbody>
          </table>
        </div>
      </article>
      {open && fields && (
        <div className="dp-modal" role="dialog" aria-modal="true" aria-label={addLabel}>
          <form className="dp-dialog" onSubmit={submit}>
            <div className="dp-dialog-head"><h2>{addLabel}</h2><button type="button" className="icon-button" aria-label="بستن" onClick={() => setOpen(false)}><X size={18} /></button></div>
            {fields.map((f) => (
              <div className="fm-field" key={f.name}>
                <label htmlFor={`f-${f.name}`}>{f.label}</label>
                {f.type === "select" ? (
                  <select id={`f-${f.name}`} value={values[f.name] ?? f.options?.[0] ?? ""} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
                ) : (
                  <input id={`f-${f.name}`} required type={f.type === "number" ? "number" : "text"} value={values[f.name] ?? ""} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} />
                )}
              </div>
            ))}
            <button type="submit" className="button primary-button">ذخیره</button>
          </form>
        </div>
      )}
    </div>
  )
}
