import { serve } from "inngest/next";
import { inngest } from "@/lib/jobs/client";
import { runJobFunction } from "@/lib/jobs/function";

export const maxDuration = 300;

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [runJobFunction],
});
