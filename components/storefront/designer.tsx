"use client"

import { useMemo, useState } from "react"
import { Check, ShoppingBag } from "lucide-react"
import type { CatalogProduct } from "@/lib/generated-products"
import { buildDesignerQuote } from "@/lib/designer-quote"
import { toman } from "@/lib/format"

export function SystemDesigner({
  catalog,
  onAddLines,
}: {
  catalog: CatalogProduct[]
  onAddLines: (lines: { id: string; name: string; price: number; qty: number }[]) => void
}) {
  const [spaceType, setSpaceType] = useState("ویلا و خانه")
  const [cameraCount, setCameraCount] = useState(4)
  const [nightMode, setNightMode] = useState("رنگی در شب")
  const [recordingDays, setRecordingDays] = useState(15)
  const [added, setAdded] = useState(false)

  const quote = useMemo(
    () =>
      buildDesignerQuote(catalog, {
        cameraCount,
        nightColor: nightMode === "رنگی در شب",
        recordingDays,
      }),
    [catalog, cameraCount, nightMode, recordingDays],
  )

  const number = (value: number) => new Intl.NumberFormat("fa-IR").format(value)

  function addPackage() {
    const factor = quote.subtotal > 0 ? quote.total / quote.subtotal : 1
    onAddLines(
      quote.lines.map((line) => ({
        id: String(line.productId),
        name: line.name,
        price: Math.round(line.price * factor),
        qty: line.qty,
      })),
    )
    setAdded(true)
  }

  return (
    <section className="system-designer" id="designer" aria-labelledby="designer-title">
      <div className="system-designer-heading">
        <span className="section-kicker">طراحی در چند قدم</span>
        <h2 id="designer-title">سیستم هوشمند نظارتی</h2>
        <p>مشخصات محل را بگویید؛ فاکتور از قیمت واقعی کاتالوگ ساخته می‌شود.</p>
      </div>
      <div className="system-designer-layout">
        <div className="system-designer-controls">
          <fieldset className="designer-field">
            <legend>نوع محل</legend>
            <div className="designer-options" role="group" aria-label="نوع محل">
              {["ویلا و خانه", "مغازه", "کارگاه و کارخانه"].map((option) => (
                <button
                  type="button"
                  key={option}
                  aria-pressed={spaceType === option}
                  className={spaceType === option ? "designer-option option-active" : "designer-option"}
                  onClick={() => {
                    setSpaceType(option)
                    setAdded(false)
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="designer-field">
            <legend>تعداد نقاط نیازمند دوربین</legend>
            <div className="designer-options" role="group" aria-label="تعداد دوربین">
              {[4, 8, 16].map((count) => (
                <button
                  type="button"
                  key={count}
                  aria-pressed={cameraCount === count}
                  className={cameraCount === count ? "designer-option option-active" : "designer-option"}
                  onClick={() => {
                    setCameraCount(count)
                    setAdded(false)
                  }}
                >
                  {number(count)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="designer-field">
            <legend>دید در شب</legend>
            <div className="designer-options" role="group" aria-label="نوع دید در شب">
              {["مادون‌قرمز", "رنگی در شب"].map((option) => (
                <button
                  type="button"
                  key={option}
                  aria-pressed={nightMode === option}
                  className={nightMode === option ? "designer-option option-active" : "designer-option"}
                  onClick={() => {
                    setNightMode(option)
                    setAdded(false)
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="designer-field">
            <legend>روزهای ضبط</legend>
            <div className="designer-options" role="group" aria-label="مدت نگهداری تصاویر">
              {[15, 30, 60].map((days) => (
                <button
                  type="button"
                  key={days}
                  aria-pressed={recordingDays === days}
                  className={recordingDays === days ? "designer-option option-active" : "designer-option"}
                  onClick={() => {
                    setRecordingDays(days)
                    setAdded(false)
                  }}
                >
                  {number(days)} روز
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        <aside className="designer-summary" aria-label="فاکتور پیشنهادی">
          <h3>فاکتور پیشنهادی شما</h3>
          <ul>
            {quote.lines.map((item) => (
              <li key={`${item.productId}-${item.name}`}>
                <span>{item.name}</span>
                <b>{toman(item.lineTotal)}</b>
              </li>
            ))}
          </ul>
          <div className="designer-total-row">
            <div>
              <strong>{toman(quote.total)}</strong>
              <span>
                جمع جزء {toman(quote.subtotal)} · تخفیف بسته {number(quote.discountPct)}٪
              </span>
            </div>
            <button type="button" onClick={addPackage} disabled={!catalog.length}>
              {added ? (
                <>
                  <Check size={17} /> افزوده شد
                </>
              ) : (
                <>
                  <ShoppingBag size={17} /> افزودن فاکتور به سبد
                </>
              )}
            </button>
          </div>
          {added && (
            <p className="designer-success" role="status">
              <Check size={14} /> فاکتور {spaceType} با {number(cameraCount)} دوربین به سبد اضافه شد (اقلام واقعی کاتالوگ).
            </p>
          )}
        </aside>
      </div>
    </section>
  )
}
