const nf = new Intl.NumberFormat("fa-IR")

export const fa = (n: number) => nf.format(n)
export const toman = (n: number) => `${nf.format(Math.round(n))} تومان`

export function persianDate(
  date: Date,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" },
) {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", options).format(date)
}

export function downloadCsv(filename: string, rows: Record<string, string | number>[], headers: { key: string; label: string }[]) {
  const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`
  const lines = [headers.map((h) => esc(h.label)).join(",")]
  rows.forEach((r) => lines.push(headers.map((h) => esc(r[h.key])).join(",")))
  const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
