"use client"

import { ArrowLeft, Camera, ChevronLeft, HardDrive, PackageCheck, Wifi } from "lucide-react"

const categories = [
  { title: "دوربین مداربسته", subtitle: "آنالوگ و تحت شبکه", icon: Camera, tone: "cat-blue", amount: "۲۴۸ محصول" },
  { title: "دستگاه ضبط", subtitle: "DVR و NVR", icon: HardDrive, tone: "cat-violet", amount: "۸۶ محصول" },
  { title: "پکیج‌های آماده", subtitle: "راهکار کامل نظارتی", icon: PackageCheck, tone: "cat-teal", amount: "۳۲ پکیج" },
  { title: "تجهیزات شبکه", subtitle: "سوئیچ، کابل و PoE", icon: Wifi, tone: "cat-amber", amount: "۱۱۲ محصول" },
]

export function StoreCategories({
  category,
  onSelect,
}: {
  category: string
  onSelect: (title: string) => void
}) {
  return (
    <section className="category-section" id="categories">
      <div className="section-heading">
        <div>
          <span className="section-kicker">انتخاب سریع</span>
          <h2>از کجا شروع کنیم؟</h2>
          <p>تجهیزات موردنیازتان را بر اساس دسته‌بندی پیدا کنید.</p>
        </div>
        <a href="#featured" className="text-link">
          همه دسته‌بندی‌ها <ArrowLeft size={15} />
        </a>
      </div>
      <div className="category-grid">
        {categories.map(({ title, subtitle, icon: Icon, tone, amount }) => (
          <button
            key={title}
            type="button"
            className={`category-card ${category === title ? "category-selected" : ""}`}
            onClick={() => {
              onSelect(category === title ? "همه محصولات" : title)
              document.getElementById("featured")?.scrollIntoView({ behavior: "smooth" })
            }}
          >
            <span className={`category-icon ${tone}`}>
              <Icon size={22} />
            </span>
            <span className="category-copy">
              <b>{title}</b>
              <small>{subtitle}</small>
            </span>
            <span className="category-count">{amount}</span>
            <ChevronLeft size={16} className="category-arrow" />
          </button>
        ))}
      </div>
    </section>
  )
}
