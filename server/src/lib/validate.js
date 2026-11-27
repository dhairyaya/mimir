export function parseHttpUrl(value) {
  const raw = String(value ?? "").trim().slice(0, 2048);
  if (!raw) return "";

  try {
    const url = new URL(raw);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
