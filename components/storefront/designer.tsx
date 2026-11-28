"use client"

import { useState } from "react"
import { Check, ShoppingBag } from "lucide-react"

export function SystemDesigner({ onAdd }: { onAdd: (item: { name: string; price: number }) => void }) {
  const [spaceType, setSpaceType] = useState("ویلا و خانه")
  const [cameraCount, setCameraCount] = useState(4)
  const [nightMode, setNightMode] = useState("رنگی در شب")
  const [recordingDays, setRecordingDays] = useState(15)
  const [added, setAdded] = useState(false)

  const cameraCost = cameraCount * (nightMode === "رنگی در شب" ? 3_450_000 : 3_150_000)
  const recorderCost = cameraCount === 4 ? 3_900_000 : cameraCount === 8 ? 7_600_000 : 13_900_000
  const storageCost = recordingDays === 15 ? 4_600_000 : recordingDays === 30 ? 8_900_000 : 17_000_000
  const switchCost = cameraCount === 4 ? 2_150_000 : cameraCount === 8 ? 3_800_000 : 5_200_000
  const cableCost = Math.ceil(cameraCount / 4) * 840_000
  const subtotal = cameraCost + recorderCost + storageCost + switchCost + cableCost
  const total = Math.round(subtotal * 0.95)
  const number = (value: number) => new Intl.NumberFormat("fa-IR").format(value)
  const recorderChannels = cameraCount === 4 ? 4 : cameraCount === 8 ? 8 : 16
  const storageCapacity = recordingDays === 15 ? 4 : recordingDays === 30 ? 8 : 16
  const switchPorts = cameraCount === 4 ? 8 : cameraCount === 8 ? 16 : 24
  const items = [
    { name: `${number(cameraCount)} عدد دوربین ${nightMode === "رنگی در شب" ? "رنگی در شب" : "مادون‌قرمز"}`, price: cameraCost },
    { name: `دستگاه NVR ${number(recorderChannels)} کانال`, price: recorderCost },
    { name: `هارد نظارتی ${number(storageCapacity)} ترابایت × ${storageCapacity > 8 ? "۲" : "۱"}`, price: storageCost },
    { name: `سوئیچ ${number(switchPorts)} پورت PoE`, price: switchCost },
    { name: "کابل شبکه و متعلقات", price: cableCost },
  ]

  function addPackage() {
    onAdd({ name: `بسته نظارتی ${spaceType}، ${number(cameraCount)} دوربین`, price: total })
    setAdded(true)
  }

  return (
    <section className="system-designer" id="designer" aria-labelledby="designer-title">
      <div className="system-designer-heading">
        <span className="section-kicker">طراحی در چند قدم</span>
        <h2 id="designer-title">سیستم هوشمند نظارتی</h2>
        <p>مشخصات محل را بگویید؛ بستهٔ کامل پیشنهادی را یک‌جا بخرید.</p>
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
        <aside className="designer-summary" aria-label="بستهٔ پیشنهادی شما">
          <h3>بستهٔ پیشنهادی شما</h3>
          <ul>
            {items.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span>
                <b>{number(item.price)}</b>
              </li>
            ))}
          </ul>
          <div className="designer-total-row">
            <div>
              <strong>
                {number(total)} <small>تومان</small>
              </strong>
              <span>تخفیف بسته: ۵٪</span>
            </div>
            <button type="button" onClick={addPackage}>
              {added ? (
                <>
                  <Check size={17} /> افزوده شد
                </>
              ) : (
                <>
                  <ShoppingBag size={17} /> افزودن بسته به سبد
                </>
              )}
            </button>
          </div>
          {added && (
            <p className="designer-success" role="status">
              <Check size={14} /> بستهٔ {spaceType} با {number(cameraCount)} دوربین به سبد خرید اضافه شد.
            </p>
          )}
        </aside>
      </div>
    </section>
  )
}
