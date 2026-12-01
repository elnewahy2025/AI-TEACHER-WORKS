export async function validateGeminiKey(key: string): Promise<boolean> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,
    { method: "GET", cache: "no-store" },
  );
  return res.ok;
}
