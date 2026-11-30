import { clientConfig } from "@/lib/config";

export default function Home() {
  return (
    <main className="min-h-screen bg-paper px-6 py-10 text-ink">
      <aside className="max-w-sm rounded-card border border-line bg-white p-6 shadow-card">
        <p className="font-heading text-2xl font-semibold">{clientConfig.clientName}</p>
        <p className="mt-2 text-sm text-muted">لوحة البداية</p>
      </aside>
    </main>
  );
}
