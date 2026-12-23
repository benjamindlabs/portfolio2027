import { useState, type FormEvent } from "react";
import { SITE } from "../../content/portfolio";
import { findCv } from "../../lib/useAssets";
import Reveal from "../Reveal";
import SectionHeadline from "../SectionHeadline";
import sh from "./Section.module.css";
import styles from "./Contact.module.css";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const cv = findCv();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const nameError    = touched && !name.trim()         ? "Required" : "";
  const emailError   = touched && !EMAIL_RE.test(email) ? "Valid email required" : "";
  const messageError = touched && !message.trim()       ? "Required" : "";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    if (!name.trim() || !EMAIL_RE.test(email) || !message.trim()) return;

    const key = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

    if (key) {
      setStatus({ kind: "sending" });
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: key,
            name,
            email,
            subject,
            message,
            botcheck: "",
          }),
        });
        if (!res.ok) throw new Error(String(res.status));
        setStatus({ kind: "sent" });
        setName(""); setEmail(""); setSubject(""); setMessage("");
        setTouched(false);
      } catch {
        setStatus({ kind: "error" });
      }
    } else {
      const body = encodeURIComponent(message);
      const subj = encodeURIComponent(subject || `Message from ${name}`);
      window.location.href = `mailto:${SITE.email}?subject=${subj}&body=${body}`;
      setStatus({ kind: "sending" });
      setTimeout(() => setStatus({ kind: "idle" }), 2500);
    }
  }

  const activeSocials = SITE.socials.filter((s) => s.url);
  const sending = status.kind === "sending";

  return (
    <section
      id="contact"
      className={`${sh.section} ${sh.hairlineTop} ${styles.section}`}
    >
      <div className={sh.inner}>
        {/* headline + lead */}
        <div className={styles.intro}>
          <SectionHeadline line1={["Start", "a"]} line2={["project."]} />
          <p className={styles.lead}>
            Open to remote work worldwide. Send a message and I'll get back to
            you within 24 hours.
          </p>
        </div>

        <Reveal>
          <div className={styles.grid}>

            {/* ── Left: contact details ── */}
            <div className={styles.details}>
              <div className={styles.row}>
                <span className={styles.label}>Email</span>
                <a href={`mailto:${SITE.email}`} className={`${styles.value}`}>
                  {SITE.email}
                </a>
              </div>

              <div className={styles.row}>
                <span className={styles.label}>Phone</span>
                <a href={SITE.phoneHref} className={`${styles.value}`}>
                  {SITE.phone}
                </a>
              </div>

              <div className={styles.row}>
                <span className={styles.label}>Location</span>
                <span className={styles.value}>{SITE.location}</span>
              </div>

              <div className={styles.row}>
                <span className={styles.label}>Availability</span>
                <span className={styles.value}>{SITE.availability}</span>
              </div>

              {activeSocials.length > 0 && (
                <div className={styles.row}>
                  <span className={styles.label}>Socials</span>
                  <div className={styles.socials}>
                    {activeSocials.map((s) => (
                      <a
                        key={s.label}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.socialPill}
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {cv && (
                <a
                  href={cv}
                  download="Iboi-Benjamin-CV.pdf"
                  className={styles.cvBtn}
                >
                  ↓ Download CV
                </a>
              )}
            </div>

            {/* ── Right: form ── */}
            <div className={styles.formWrap}>
              <form
                className={styles.formCard}
                onSubmit={handleSubmit}
                noValidate
              >
                {/* name + email side by side */}
                <div className={styles.fieldRow}>
                  <div className={styles.field}>
                    <label htmlFor="cf-name" className={styles.fieldLabel}>
                      Name
                    </label>
                    <input
                      id="cf-name"
                      className={styles.input}
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                    />
                    {nameError && <span className={styles.error}>{nameError}</span>}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="cf-email" className={styles.fieldLabel}>
                      Email
                    </label>
                    <input
                      id="cf-email"
                      type="email"
                      className={styles.input}
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                    />
                    {emailError && <span className={styles.error}>{emailError}</span>}
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="cf-subject" className={styles.fieldLabel}>
                    Subject
                  </label>
                  <input
                    id="cf-subject"
                    className={styles.input}
                    placeholder="What's this about?"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="cf-message" className={styles.fieldLabel}>
                    Message
                  </label>
                  <textarea
                    id="cf-message"
                    rows={5}
                    className={styles.input}
                    placeholder="Tell me about your project…"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  {messageError && <span className={styles.error}>{messageError}</span>}
                </div>

                {/* honeypot */}
                <input
                  type="checkbox"
                  name="botcheck"
                  className={styles.honeypot}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <div className={styles.submitRow}>
                  <button
                    type="submit"
                    className={styles.btnSend}
                    disabled={sending}
                  >
                    {sending ? "Sending…" : "Send message"}
                  </button>

                  <p
                    className={`${styles.status} ${
                      status.kind === "sent" ? styles.statusSent :
                      status.kind === "error" ? styles.statusError : ""
                    }`}
                    aria-live="polite"
                  >
                    {status.kind === "sent"
                      ? "✓ Message sent — I'll be in touch."
                      : status.kind === "error"
                        ? "Something went wrong. Email me directly."
                        : status.kind === "sending" && !import.meta.env.VITE_WEB3FORMS_KEY
                          ? "Opening your email app…"
                          : ""}
                  </p>
                </div>
              </form>
            </div>

          </div>
        </Reveal>
      </div>
    </section>
  );
}
