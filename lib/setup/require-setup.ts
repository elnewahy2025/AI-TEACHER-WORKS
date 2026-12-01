import { redirect } from "next/navigation";
import { getSetupState } from "./state";

export async function requireSetupComplete() {
  const state = await getSetupState();
  if (!state.setupCompleted) redirect("/setup");
  return state;
}

export async function redirectIfSetupComplete() {
  const state = await getSetupState();
  if (state.setupCompleted) redirect("/");
  return state;
}
