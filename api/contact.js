const recipient = "hi@damiduuofc.dev";
const destination = `https://formsubmit.co/ajax/${recipient}`;
const page = "https://damiduuofc.dev/contact";
const limits = { name: 100, email: 254, phone: 24, project: 100, message: 5000, reply: 12 };

export default async function contact(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (status, reason) => res.status(status).json({ success: false, reason });
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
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

  try {
    // Choose exactly one provider per request. A timeout can happen after acceptance.
    const key = process.env.RESEND_API_KEY;
    const subject = "New portfolio inquiry";
    const response = await fetch(key ? "https://api.resend.com/emails" : destination, {
      method: "POST",
      headers: {
        Accept: "application/json", "Content-Type": "application/json",
        ...(key ? { Authorization: `Bearer ${key}` } : { Referer: page }),
      },
      body: JSON.stringify(key ? {
        from: "Portfolio <contact@damiduuofc.dev>",
        to: [recipient], reply_to: fields.email, subject,
        text: Object.entries(fields).map(([label, value]) => `${label}: ${value}`).join("\n"),
      } : { ...fields, _subject: subject, _template: "table", _url: page }),
      signal: AbortSignal.timeout(45000),
    });
    const result = await response.json().catch(() => null);
    if (!result) {
      console.error("Contact provider returned an unexpected response", response.status);
      return fail(502, "unconfirmed");
    }
    if (key) {
      if (response.ok && result.id) return res.status(200).json({ success: true });
      console.warn("Email API rejected submission", response.status);
      return fail(502, "rejected");
    }
    if (/activat|confirm your email/i.test(result.message ?? "")) {
      console.warn("Contact provider requires activation");
      return fail(503, "activation");
    }
    if (!response.ok || String(result.success) !== "true") {
      console.warn("Contact provider rejected submission", response.status);
      return fail(response.status === 429 ? 429 : 502, "rejected");
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Contact provider request failed", error.name);
    return fail(error.name === "TimeoutError" ? 504 : 502, "unconfirmed");
  }
}
