import type { Metadata } from "next"
import { StoreHeader, StoreFooter } from "@/components/store-chrome"

export const metadata: Metadata = { title: "حریم خصوصی" }

export default function Page() {
  return (
    <main className="storefront" dir="rtl">
      <StoreHeader />
      <article className="pg-wrap legal">
        <h1 className="pg-title">حریم خصوصی</h1>
        <p className="legal-warn">این متن یک پیش‌نویس عمومی است و جایگزین مشاوره حقوقی نیست. پیش از راه‌اندازی با یک حقوقدان نهایی شود.</p>
        <h2>چه اطلاعاتی نگه می‌داریم</h2>
        <p>ایمیل یا شماره موبایل، نشانی تحویل، تاریخچهٔ سفارش‌ها و پیام‌های پشتیبانی. رمز عبور به‌صورت یک‌طرفه رمزنگاری (hash) ذخیره می‌شود و برای ما قابل مشاهده نیست.</p>
        <h2>استفاده از اطلاعات</h2>
        <p>فقط برای پردازش سفارش، ارسال، پشتیبانی و اطلاع‌رسانی دربارهٔ سفارش یا موجودی‌شدن کالا. اطلاعات شما به شخص ثالث فروخته نمی‌شود.</p>
        <h2>کوکی‌ها</h2>
        <p>تنها از یک کوکی ضروری برای ورود به حساب استفاده می‌کنیم. این کوکی از دسترس جاوااسکریپت صفحه خارج است.</p>
        <h2>درخواست حذف اطلاعات</h2>
        <p>برای حذف یا اصلاح اطلاعات خود از بخش تماس با ما درخواست دهید.</p>
      </article>
      <StoreFooter />
    </main>
  )
}
