import { useState, type FormEvent } from "react";
import { MdCheck, MdKeyboardArrowDown, MdArrowOutward, MdOutlineEmail, MdOutlinePhone, MdOutlineLocationOn, MdOutlineForum } from "react-icons/md";
import { usePageMeta } from "../hooks/usePageMeta";
import { phoneFlag, formatPhone } from "../util/phoneFlag";
import "./styles/ContactPage.css";

const email = "hi@damiduuofc.dev";

const endpoint = import.meta.env.DEV ? `https://formsubmit.co/ajax/${email}` : "/api/contact";

export default function ContactPage() {
  usePageMeta("Contact | Damidu Abeysinghe", "Contact Damidu Abeysinghe about web development, design, research and collaboration.", "/contact");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [phone, setPhone] = useState("");
  const flag = phoneFlag(phone);
  const [whatsapp, setWhatsapp] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || status === "success") return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (fields._honey) return;
    setStatus("sending");
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(50000),
      });
      const result = await response.json();
      if (!response.ok || String(result.success) !== "true" || /activat|confirm your email/i.test(result.message ?? "")) {
        throw new Error("Submission unconfirmed");
      }
      form.reset();
      setPhone("");
      setWhatsapp(false);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="inquiry" aria-labelledby="inquiry-title">
      <h1 id="inquiry-title">Let’s <em>connect</em></h1>
      <div className="inquiry-layout">
        <form action={endpoint} method="post" onSubmit={submit}
          onChange={() => { if (status !== "sending") setStatus("idle"); }}>
          <input type="hidden" name="_subject" value="New portfolio inquiry" />
          <input type="hidden" name="_template" value="table" />
          <input name="_honey" hidden tabIndex={-1} autoComplete="off" />
          <MdOutlineForum size={28} aria-hidden="true" />
          <h2>Start a conversation</h2>
          <p>Tell me what you’re working on and how I can help.</p>
          <fieldset disabled={status === "sending"} className="inquiry-fields">
            <label>Name *<input name="name" autoComplete="name" placeholder="Your name" maxLength={100} pattern=".*\S.*" required /></label>
            <label>Email *<input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required /></label>
            <label>Phone{whatsapp && " *"}
              <span className="inquiry-control">
                <input type="tel" name="phone" autoComplete="tel" placeholder="+94 77 123 4567"
                  value={phone} required={whatsapp} maxLength={24}
                  pattern="[+][0-9]{1,3} [0-9]+" title="Enter a country code and phone number"
                  onFocus={() => setPhone(current => current || "+")}
                  onBlur={() => setPhone(current => current === "+" ? "" : current)}
                  onChange={e => setPhone(formatPhone(e.target.value))} />
                {flag && <span className="phone-flag" aria-hidden="true">{flag}</span>}
              </span>
            </label>
            <label>Project type
              <span className="inquiry-control">
                <select name="project" defaultValue="">
                  <option value="">Select a type</option>
                  {["Website", "Web application", "Mobile app", "UI/UX design", "Research", "Other"].map(t => <option key={t}>{t}</option>)}
                </select>
                <MdKeyboardArrowDown aria-hidden="true" />
              </span>
            </label>
            <label className="inquiry-wide">Message *
              <textarea name="message" placeholder="What would you like to build or discuss?" required maxLength={5000} rows={5}
                onChange={e => e.target.setCustomValidity(e.target.value.trim() ? "" : "Please enter a message.")} />
            </label>
            <fieldset className="inquiry-wide inquiry-options">
              <legend>How should I reply?</legend>
              {["Email", "WhatsApp"].map(value => <label key={value}><input type="radio" name="reply" value={value}
                defaultChecked={value === "Email"} onChange={() => setWhatsapp(value === "WhatsApp")} />{value}</label>)}
            </fieldset>
          </fieldset>
          <button type="submit" data-state={status} aria-busy={status === "sending"}
            disabled={status === "sending" || status === "success"}>
            <span className="send-liquid" aria-hidden="true">
              <svg viewBox="0 0 240 12" preserveAspectRatio="none">
                <path fill="currentColor" d="M0 6 Q30 -5 60 6 T120 6 T180 6 T240 6 V12 H0Z" />
              </svg>
            </span>
            {status === "sending" ? "Sending…" : status === "success" ? "Submitted" : "Send message"}
            {status === "success" ? <MdCheck aria-hidden="true" /> :
              status !== "sending" && <MdArrowOutward aria-hidden="true" />}
          </button>
          <div role="status">
            {status === "success" && "Thanks! Your message was submitted."}
            {status === "error" && <>I couldn’t confirm delivery. Your message is still here. You can also email <a href={`mailto:${email}`}>{email}</a>.</>}
          </div>
        </form>
        <aside aria-label="Contact details">
          <a href={`mailto:${email}`}><MdOutlineEmail />{email}</a>
          <a href="tel:+94763801234"><MdOutlinePhone />+94 76 380 1234</a>
          <span><MdOutlineLocationOn />Sri Lanka</span>
        </aside>
      </div>
    </section>
  );
}
