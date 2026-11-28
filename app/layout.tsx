import type { Metadata, Viewport } from "next"
import { Vazirmatn } from "next/font/google"
import { CartProvider } from "@/components/cart-provider"
import { CompareProvider } from "@/components/compare-provider"
import "./globals.css"
import "./pages.css"

const vazir = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazir", display: "swap" })

export const metadata: Metadata = {
  title: { default: "دیدبان | فروشگاه تجهیزات نظارتی", template: "%s | دیدبان" },
  description: "خرید دوربین مداربسته و تجهیزات نظارتی با ضمانت اصالت، مشاوره تخصصی و ارسال سراسری از فروشگاه دیدبان.",
}

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f9fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
}

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" className={vazir.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <CartProvider><CompareProvider>{children}</CompareProvider></CartProvider>
      </body>
    </html>
  )
}
