import { ArrowLeft, ArrowUpLeft, ShieldCheck, Zap } from "lucide-react"

export function StoreHero() {
  return (
    <section className="store-hero" id="home">
      <div className="hero-photo" />
      <div className="hero-grid-overlay" />
      <div className="hero-content">
        <div className="hero-kicker">
          <span /> تجهیزات هوشمند نظارتی
        </div>
        <h1>
          امنیت را
          <br />
          از <em>دیدبان</em> بخواهید.
        </h1>
        <p>با خیال راحت انتخاب کنید؛ از یک دوربین تا یک سیستم نظارتی کامل، ما برای هر فضا راهکار داریم.</p>
        <div className="hero-actions">
          <a className="hero-primary" href="#featured">
            مشاهده محصولات <ArrowLeft size={17} />
          </a>
          <a className="hero-secondary" href="#designer">
            <span>
              <Zap size={15} />
            </span>
            طراحی هوشمند سیستم
          </a>
        </div>
        <div className="hero-proof">
          <div className="proof-avatars">
            <i>ر</i>
            <i>م</i>
            <i>ع</i>
            <i>+</i>
          </div>
          <span>
            <b>بیش از ۱۲ هزار مشتری</b>
            <small>با خیال آسوده انتخاب کردند</small>
          </span>
          <div className="proof-divider" />
          <span className="proof-rating">
            <b>
              ۴.۹ <span>★</span>
            </b>
            <small>از ۵ امتیاز کاربران</small>
          </span>
        </div>
      </div>
      <div className="hero-camera-status">
        <span className="record-dot" /> LIVE <i>CAM 01</i>
        <small>IR NIGHT VISION</small>
      </div>
      <div className="hero-stat-card">
        <span className="stat-card-icon">
          <ShieldCheck size={17} />
        </span>
        <div>
          <b>پوشش هوشمند، آرامش همیشگی</b>
          <small>راهکار متناسب با نیاز شما</small>
        </div>
        <ArrowUpLeft size={15} />
      </div>
      <div className="hero-pagination">
        <i className="current" />
        <i />
        <i />
      </div>
    </section>
  )
}
