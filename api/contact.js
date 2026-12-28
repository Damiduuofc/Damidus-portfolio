import nodemailer from "nodemailer";

const mailbox = "damiduofc@gmail.com";
const limits = { name: 100, email: 254, phone: 24, project: 100, message: 5000, reply: 12 };

export default async function contact(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (status, reason) => res.status(status).json({ success: false, reason });
  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (req.method === "GET") {
    return res.status(200).json({ available: Boolean(password) });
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

  if (!password) return fail(503, "unavailable");

  try {
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: mailbox, pass: password },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });
    const result = await transport.sendMail({
      from: { name: "Portfolio", address: mailbox },
      to: mailbox,
      replyTo: { address: fields.email, name: "" },
      subject: "New portfolio inquiry",
      text: Object.entries(fields).map(([label, value]) => `${label}: ${value}`).join("\n"),
    });
    if (!result.accepted.includes(mailbox)) return fail(502, "rejected");
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Contact provider request failed", error.code);
    return fail(error.code === "ETIMEDOUT" ? 504 : 502, "unconfirmed");
  }
}
