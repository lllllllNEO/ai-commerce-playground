import { Cpu } from "lucide-react";

export default function Home() {
  return (
    <main className="grid min-h-screen place-content-center gap-5 bg-slate-950 text-center text-white">
      <Cpu className="mx-auto text-teal-300" size={48} />
      <h1 className="text-4xl font-bold">مدار</h1>
      <p className="text-slate-300">فروشگاه آزمایشی قطعات کامپیوتر</p>
    </main>
  );
}
