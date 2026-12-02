/** CSV export. Cells starting with = + - @ are prefixed so Excel cannot run them as formulas (CSV injection). */
export function csvCell(value: string | number | null | undefined): string {
  if (typeof value === "number") return String(value)
  let s = String(value ?? "")
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export function toCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  return "\ufeff" + [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n")
}
