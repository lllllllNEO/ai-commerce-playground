import "./globals.css";

export const metadata = { title: "مدار | فروشگاه قطعات کامپیوتر" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
