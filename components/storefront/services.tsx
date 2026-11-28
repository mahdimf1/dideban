import Link from "next/link"
import { Headphones, PackageCheck, ShieldCheck, Truck } from "lucide-react"

export function StoreServices() {
  return (
    <section className="service-strip" id="services">
      <div>
        <span className="service-icon">
          <Truck size={19} />
        </span>
        <div>
          <b>ارسال مطمئن و سریع</b>
          <small>به تمام شهرهای ایران</small>
        </div>
      </div>
      <div>
        <span className="service-icon">
          <ShieldCheck size={19} />
        </span>
        <div>
          <b>گارانتی معتبر</b>
          <small>تضمین اصالت و کیفیت</small>
        </div>
      </div>
      <div>
        <span className="service-icon">
          <Headphones size={19} />
        </span>
        <div>
          <b>مشاوره پیش از خرید</b>
          <small>با کارشناسان متخصص</small>
        </div>
      </div>
      <Link href="/install">
        <span className="service-icon">
          <PackageCheck size={19} />
        </span>
        <div>
          <b>نصب تخصصی</b>
          <small>در شهر شما، با هماهنگی</small>
        </div>
      </Link>
    </section>
  )
}
