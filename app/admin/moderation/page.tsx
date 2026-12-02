"use client"

import { useState } from "react"
import { AdminPage, Notice, Panel, dbDate, useAction, useApi } from "@/components/admin/kit"
import { apiSend } from "@/lib/client-api"

type Review = { id: number; product: string; name: string; rating: number; body: string; created_at: string }
type Question = { id: number; product: string; question: string; created_at: string }

export default function Page() {
  const { data, error, loading, reload } = useApi<{ reviews: Review[]; questions: Question[] }>("/api/admin/moderation")
  const a = useAction(reload)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const decide = (type: "review" | "question", id: number, status: "approved" | "rejected", answer?: string) =>
    void a.run(() => apiSend("PATCH", "/api/admin/moderation", { type, id, status, answer }))

  return (
    <AdminPage title="نظرات و پرسش‌ها" subtitle="هیچ نظر یا پرسشی بدون تأیید شما منتشر نمی‌شود">
      {a.error && <p role="alert" style={{ color: "#e5484d" }}>{a.error}</p>}
      <Panel title="نظرات در انتظار تأیید">
        <div className="table-scroll"><table>
          <thead><tr><th>کالا</th><th>کاربر</th><th>امتیاز</th><th>متن (متن ساده نمایش داده می‌شود)</th><th>زمان</th><th /></tr></thead>
          <tbody>{data?.reviews.map((r) => (
            <tr key={r.id}><td>{r.product}</td><td>{r.name}</td><td>{"★".repeat(r.rating)}</td><td style={{ maxWidth: 360, whiteSpace: "pre-wrap" }}>{r.body}</td><td>{dbDate(r.created_at)}</td>
              <td><button type="button" className="button primary-button" onClick={() => decide("review", r.id, "approved")}>تأیید</button>{" "}<button type="button" className="button secondary-button" onClick={() => decide("review", r.id, "rejected")}>رد</button></td></tr>
          ))}</tbody>
        </table></div>
        <Notice error={error} loading={loading && !data} empty={!loading && data?.reviews.length === 0} />
      </Panel>
      <Panel title="پرسش‌های در انتظار پاسخ">
        <div className="table-scroll"><table>
          <thead><tr><th>کالا</th><th>پرسش</th><th>پاسخ</th><th /></tr></thead>
          <tbody>{data?.questions.map((q) => (
            <tr key={q.id}><td>{q.product}</td><td style={{ maxWidth: 300, whiteSpace: "pre-wrap" }}>{q.question}</td>
              <td><textarea aria-label={`پاسخ پرسش ${q.id}`} rows={2} value={answers[q.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} /></td>
              <td><button type="button" className="button primary-button" onClick={() => decide("question", q.id, "approved", answers[q.id])}>انتشار با پاسخ</button>{" "}<button type="button" className="button secondary-button" onClick={() => decide("question", q.id, "rejected")}>رد</button></td></tr>
          ))}</tbody>
        </table></div>
        <Notice empty={!loading && data?.questions.length === 0} />
      </Panel>
    </AdminPage>
  )
}
