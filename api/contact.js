const recipient = "hi@damiduuofc.dev";
const limits = { name: 100, email: 254, phone: 24, project: 100, message: 5000, reply: 12 };

export default async function contact(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (status, reason) => res.status(status).json({ success: false, reason });
  const key = process.env.RESEND_API_KEY?.trim();
  if (req.method === "GET") {
    return res.status(200).json({ available: Boolean(key) });
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return fail(405, "method");
  }
  if (req.headers["sec-fetch-site"] === "cross-site") return fail(403, "origin");
  if (!req.headers["content-type"]?.startsWith("application/json")) return fail(415, "format");
  const body = req.body;
  if (!body || typeof body !== "object" || body._honey) return fail(400, "invalid");
  const fields = {};
  for (const [key, limit] of Object.entries(limits)) {
    const value = body[key] ?? "";
    if (typeof value !== "string" || value.length > limit) return fail(400, "invalid");
    fields[key] = value.trim();
  }
  if (!fields.name || !fields.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)
      || !["Email", "WhatsApp"].includes(fields.reply)
      || (fields.reply === "WhatsApp" && !fields.phone)
      || (fields.phone && !/^\+\d{1,3} \d+$/.test(fields.phone))) {
    return fail(400, "invalid");
  }

  if (!key) return fail(503, "unavailable");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from: "Portfolio <contact@damiduuofc.dev>",
        to: [recipient],
        reply_to: fields.email,
        subject: "New portfolio inquiry",
        text: Object.entries(fields).map(([label, value]) => `${label}: ${value}`).join("\n"),
      }),
      signal: AbortSignal.timeout(45000),
    });
    const result = await response.json();
    if (!response.ok || !result.id) {
      // Log the provider category only. Messages can contain addresses or other form data.
      const category = /^[a-z_]{1,60}$/.test(result.name ?? "") ? result.name : "unknown";
      console.warn("Email API rejected submission", response.status, category);
      return fail(502, "rejected");
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Contact provider request failed", error.name);
    return fail(error.name === "TimeoutError" ? 504 : 502, "unconfirmed");
  }
}
