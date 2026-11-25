"use client"

import { useMemo, useState } from "react"
import {
  ArrowLeft, ArrowUpLeft, BadgeCheck, Bell, Camera, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleUserRound, HardDrive, Headphones, Heart, Menu, PackageCheck,
  Search, ShieldCheck, ShoppingBag, ShoppingCart, SlidersHorizontal, Sparkles,
  Truck, Wifi, X, Zap,
} from "lucide-react"
import Link from "next/link"
import { useCart } from "@/components/cart-provider"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"
import { ProductCard } from "@/components/product-card"
import { products } from "@/lib/data"

const categories = [
  { title: "دوربین مداربسته", subtitle: "آنالوگ و تحت شبکه", icon: Camera, tone: "cat-blue", amount: "۲۴۸ محصول" },
  { title: "دستگاه ضبط", subtitle: "DVR و NVR", icon: HardDrive, tone: "cat-violet", amount: "۸۶ محصول" },
  { title: "پکیج‌های آماده", subtitle: "راهکار کامل نظارتی", icon: PackageCheck, tone: "cat-teal", amount: "۳۲ پکیج" },
  { title: "تجهیزات شبکه", subtitle: "سوئیچ، کابل و PoE", icon: Wifi, tone: "cat-amber", amount: "۱۱۲ محصول" },
]

function SystemDesigner({ onAdd }: { onAdd: (item: { name: string; price: number }) => void }) {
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

  return <section className="system-designer" id="designer" aria-labelledby="designer-title">
    <div className="system-designer-heading"><span className="section-kicker">طراحی در چند قدم</span><h2 id="designer-title">سیستم هوشمند نظارتی</h2><p>مشخصات محل را بگویید؛ بستهٔ کامل پیشنهادی را یک‌جا بخرید.</p></div>
    <div className="system-designer-layout">
      <div className="system-designer-controls">
        <fieldset className="designer-field"><legend>نوع محل</legend><div className="designer-options" role="group" aria-label="نوع محل">{["ویلا و خانه", "مغازه", "کارگاه و کارخانه"].map((option)=><button type="button" key={option} aria-pressed={spaceType === option} className={spaceType === option ? "designer-option option-active" : "designer-option"} onClick={()=>{setSpaceType(option);setAdded(false)}}>{option}</button>)}</div></fieldset>
        <fieldset className="designer-field"><legend>تعداد نقاط نیازمند دوربین</legend><div className="designer-options" role="group" aria-label="تعداد دوربین">{[4, 8, 16].map((count)=><button type="button" key={count} aria-pressed={cameraCount === count} className={cameraCount === count ? "designer-option option-active" : "designer-option"} onClick={()=>{setCameraCount(count);setAdded(false)}}>{number(count)}</button>)}</div></fieldset>
        <fieldset className="designer-field"><legend>دید در شب</legend><div className="designer-options" role="group" aria-label="نوع دید در شب">{["مادون‌قرمز", "رنگی در شب"].map((option)=><button type="button" key={option} aria-pressed={nightMode === option} className={nightMode === option ? "designer-option option-active" : "designer-option"} onClick={()=>{setNightMode(option);setAdded(false)}}>{option}</button>)}</div></fieldset>
        <fieldset className="designer-field"><legend>روزهای ضبط</legend><div className="designer-options" role="group" aria-label="مدت نگهداری تصاویر">{[15, 30, 60].map((days)=><button type="button" key={days} aria-pressed={recordingDays === days} className={recordingDays === days ? "designer-option option-active" : "designer-option"} onClick={()=>{setRecordingDays(days);setAdded(false)}}>{number(days)} روز</button>)}</div></fieldset>
      </div>
      <aside className="designer-summary" aria-label="بستهٔ پیشنهادی شما"><h3>بستهٔ پیشنهادی شما</h3><ul>{items.map((item)=><li key={item.name}><span>{item.name}</span><b>{number(item.price)}</b></li>)}</ul><div className="designer-total-row"><div><strong>{number(total)} <small>تومان</small></strong><span>تخفیف بسته: ۵٪</span></div><button type="button" onClick={addPackage}>{added ? <><Check size={17}/> افزوده شد</> : <><ShoppingBag size={17}/> افزودن بسته به سبد</>}</button></div>{added && <p className="designer-success" role="status"><Check size={14}/> بستهٔ {spaceType} با {number(cameraCount)} دوربین به سبد خرید اضافه شد.</p>}</aside>
    </div>
  </section>
}

export default function Storefront() {
  const { add } = useCart()
  const [category, setCategory] = useState("همه محصولات")
  const [search, setSearch] = useState("")
  const filteredProducts = useMemo(() => products.filter((product) => (category === "همه محصولات" || product.category === category) && `${product.name} ${product.category} ${product.specs}`.toLowerCase().includes(search.trim().toLowerCase())), [category, search])

  return <main className="storefront" dir="rtl">
    <StoreHeader search={search} onSearch={setSearch}/>
    <section className="store-hero" id="home"><div className="hero-photo"/><div className="hero-grid-overlay"/><div className="hero-content"><div className="hero-kicker"><span/> تجهیزات هوشمند نظارتی</div><h1>امنیت را<br/>از <em>دیدبان</em> بخواهید.</h1><p>با خیال راحت انتخاب کنید؛ از یک دوربین تا یک سیستم نظارتی کامل، ما برای هر فضا راهکار داریم.</p><div className="hero-actions"><a className="hero-primary" href="#featured">مشاهده محصولات <ArrowLeft size={17}/></a><a className="hero-secondary" href="#designer"><span><Zap size={15}/></span>طراحی هوشمند سیستم</a></div><div className="hero-proof"><div className="proof-avatars"><i>ر</i><i>م</i><i>ع</i><i>+</i></div><span><b>بیش از ۱۲ هزار مشتری</b><small>با خیال آسوده انتخاب کردند</small></span><div className="proof-divider"/><span className="proof-rating"><b>۴.۹ <span>★</span></b><small>از ۵ امتیاز کاربران</small></span></div></div><div className="hero-camera-status"><span className="record-dot"/> LIVE <i>CAM 01</i><small>IR NIGHT VISION</small></div><div className="hero-stat-card"><span className="stat-card-icon"><ShieldCheck size={17}/></span><div><b>پوشش هوشمند، آرامش همیشگی</b><small>راهکار متناسب با نیاز شما</small></div><ArrowUpLeft size={15}/></div><div className="hero-pagination"><i className="current"/><i/><i/></div></section>
    <SystemDesigner onAdd={(item)=>add({ id: `pkg-${item.name}`, name: item.name, price: item.price, kind: "package" })}/><section className="category-section" id="categories"><div className="section-heading"><div><span className="section-kicker">انتخاب سریع</span><h2>از کجا شروع کنیم؟</h2><p>تجهیزات موردنیازتان را بر اساس دسته‌بندی پیدا کنید.</p></div><a href="#featured" className="text-link">همه دسته‌بندی‌ها <ArrowLeft size={15}/></a></div><div className="category-grid">{categories.map(({title,subtitle,icon:Icon,tone,amount})=><button key={title} className={`category-card ${category === title ? "category-selected" : ""}`} onClick={()=>{setCategory(category === title ? "همه محصولات" : title);document.getElementById("featured")?.scrollIntoView({behavior:"smooth"})}}><span className={`category-icon ${tone}`}><Icon size={22}/></span><span className="category-copy"><b>{title}</b><small>{subtitle}</small></span><span className="category-count">{amount}</span><ChevronLeft size={16} className="category-arrow"/></button>)}</div></section>
    <section className="featured-section" id="featured"><div className="section-heading featured-heading"><div><span className="section-kicker">انتخاب مشتریان</span><h2>محصولات پرفروش</h2><p>پیشنهادهایی که کیفیت‌شان را پس داده‌اند.</p></div><div className="product-tabs" role="group" aria-label="فیلتر محصولات">{["همه محصولات", "دوربین مداربسته", "دستگاه ضبط"].map((tab)=><button className={category===tab ? "tab-active" : ""} key={tab} onClick={()=>setCategory(tab)}>{tab}</button>)}</div><Link href="/products" className="filter-button"><SlidersHorizontal size={16}/> فیلترها</Link></div><div className="store-products-grid">{filteredProducts.length ? filteredProducts.map((product)=><ProductCard key={product.id} product={product}/>) : <div className="empty-products">محصولی در این دسته‌بندی پیدا نشد.</div>}</div><Link href="/products" className="all-products-link">مشاهده همه محصولات <ArrowLeft size={16}/></Link></section>
    <section className="service-strip" id="services"><div><span className="service-icon"><Truck size={19}/></span><div><b>ارسال مطمئن و سریع</b><small>به تمام شهرهای ایران</small></div></div><div><span className="service-icon"><ShieldCheck size={19}/></span><div><b>گارانتی معتبر</b><small>تضمین اصالت و کیفیت</small></div></div><div><span className="service-icon"><Headphones size={19}/></span><div><b>مشاوره پیش از خرید</b><small>با کارشناسان متخصص</small></div></div><Link href="/install"><span className="service-icon"><PackageCheck size={19}/></span><div><b>نصب تخصصی</b><small>در شهر شما، با هماهنگی</small></div></Link></section>
    <StoreFooter/>
  </main>
}
