import { getSession } from "@/lib/auth/session";
import { runHealthChecks } from "@/lib/health/run-checks";
import { HealthList } from "@/components/health/HealthList";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  const session = await getSession();
  if (!session?.user?.email) redirect("/api/auth/signin");
  const checks = await runHealthChecks();
  return (
    <main className="min-h-screen bg-paper px-4 py-8 text-ink md:px-8">
      <div className="mx-auto max-w-3xl">
        <HealthList initialChecks={checks} />
      </div>
    </main>
  );
}
