import { redirectIfSetupComplete } from "@/lib/setup/require-setup";
import { SetupWizard } from "@/components/setup/SetupWizard";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  const state = await redirectIfSetupComplete();
  return <SetupWizard initialState={state} />;
}
