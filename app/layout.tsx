import "./globals.css";
export const metadata = { title: "Volt — PC Components" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" dir="ltr"><body>{children}</body></html>;
}
