import type { Metadata, Viewport } from "next"
import { Vazirmatn } from "next/font/google"
import { AuthProvider } from "@/components/auth-provider"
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
  colorScheme: "light",
  themeColor: "#f7f9fc",
}

// Default is light. Dark only when user explicitly chose it.
const themeScript = `try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark');else document.documentElement.classList.remove('dark')}catch(e){}`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" className={vazir.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <AuthProvider>
          <CartProvider>
            <CompareProvider>{children}</CompareProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
